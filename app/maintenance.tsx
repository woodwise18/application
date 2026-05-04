import { auth, db } from '@/lib/firebase';
import { styles } from '@/styles/maintenance.styles';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

interface FurnitureItem {
  id: string;
  name: string;
  status: string;
  icon: string;
  image: string;
  treatmentData: any;
  progress: number;
}

interface CalendarEvent {
  date: string;
  title: string;
  description: string;
  furnitureName: string;
  type: 'treatment' | 'maintenance';
  priority?: string;
}

export default function MaintenanceScreen() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [furnitureItems, setFurnitureItems] = useState<FurnitureItem[]>([]);
  const [events, setEvents] = useState<{ [key: string]: CalendarEvent[] }>({});
  const [loading, setLoading] = useState(true);
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedFurnitureDetails, setSelectedFurnitureDetails] = useState<FurnitureItem | null>(null);
  const [showDayEventsModal, setShowDayEventsModal] = useState(false);
  const [selectedDayEvents, setSelectedDayEvents] = useState<CalendarEvent[]>([]);
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(0);
  const [isMigrating, setIsMigrating] = useState(false);

  useEffect(() => {
    loadFurnitureAndSchedules();
  }, []);

  const migrateTreatmentDates = async () => {
    try {
      setIsMigrating(true);
      const userId = auth.currentUser?.uid;
      if (!userId) {
        Alert.alert('Error', 'Please log in first');
        setIsMigrating(false);
        return;
      }

      const querySnapshot = await db
        .collection('treatments')
        .where('userId', '==', userId)
        .where('saved', '==', true)
        .get();

      if (querySnapshot.empty) {
        Alert.alert('No Furniture', 'Please scan furniture first');
        setIsMigrating(false);
        return;
      }

      let updatedCount = 0;
      const now = new Date();

      for (const doc of querySnapshot.docs) {
        const treatment = doc.data();
        let needsUpdate = false;
        const updates: any = {};

        // Add dates to treatment steps if missing
        if (treatment.treatmentData?.treatmentSteps) {
          const updatedSteps = treatment.treatmentData.treatmentSteps.map((step: any, index: number) => {
            if (!step.scheduledDate) {
              needsUpdate = true;
              // Schedule steps starting TODAY and over next few days
              const scheduledDate = new Date(now);
              scheduledDate.setDate(scheduledDate.getDate() + index);
              scheduledDate.setHours(10, 0, 0, 0); // 10 AM
              return {
                ...step,
                scheduledDate: scheduledDate.toISOString(),
                duration: '2'
              };
            }
            return step;
          });

          if (needsUpdate) {
            updates['treatmentData.treatmentSteps'] = updatedSteps;
          }
        }

        // Add maintenance schedule if missing
        if (!treatment.treatmentData?.maintenanceSchedule) {
          needsUpdate = true;
          const maintenanceSchedule = [
            {
              title: 'First Inspection',
              description: 'Check treatment results and furniture condition',
              scheduledDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week
              frequency: 'once',
              priority: 'high'
            },
            {
              title: 'Monthly Maintenance',
              description: 'Clean and inspect furniture',
              scheduledDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
              frequency: 'monthly',
              priority: 'medium'
            },
            {
              title: 'Quarterly Deep Clean',
              description: 'Thorough cleaning and polish',
              scheduledDate: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 days
              frequency: 'quarterly',
              priority: 'medium'
            },
            {
              title: 'Semi-Annual Inspection',
              description: 'Detailed inspection and minor repairs',
              scheduledDate: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000).toISOString(), // 180 days
              frequency: 'semi-annually',
              priority: 'high'
            },
            {
              title: 'Annual Refinishing',
              description: 'Complete refinishing and restoration',
              scheduledDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 365 days
              frequency: 'annually',
              priority: 'high'
            }
          ];
          updates['treatmentData.maintenanceSchedule'] = maintenanceSchedule;
        }

        if (needsUpdate) {
          console.log(`📝 Updating treatment: ${treatment.title}`);
          console.log('Updates:', JSON.stringify(updates, null, 2));
          await db.collection('treatments').doc(doc.id).update(updates);
          updatedCount++;
        }
      }

      Alert.alert(
        'Success',
        `Added schedules to ${updatedCount} furniture. Reloading calendar...`,
        [{ text: 'OK', onPress: () => loadFurnitureAndSchedules() }]
      );
    } catch (error: any) {
      console.error('Migration error:', error);
      Alert.alert('Error', error.message || 'Failed to add schedules');
    } finally {
      setIsMigrating(false);
    }
  };

  const loadFurnitureAndSchedules = async () => {
    try {
      setLoading(true);
      const userId = auth.currentUser?.uid;
      if (!userId) {
        setFurnitureItems([]);
        setEvents({});
        setLoading(false);
        return;
      }

      // ONLY load saved treatments (saved: true)
      const querySnapshot = await db
        .collection('treatments')
        .where('userId', '==', userId)
        .where('saved', '==', true)
        .get();

      const furniture: FurnitureItem[] = [];
      const calendarEvents: { [key: string]: CalendarEvent[] } = {};

      console.log(`📦 Found ${querySnapshot.size} saved treatments`);

      querySnapshot.forEach((doc: any) => {
        const treatment = doc.data();
        
        console.log(`🔍 Treatment: ${treatment.title}`);
        console.log(`  - Has treatmentData:`, !!treatment.treatmentData);
        console.log(`  - Has treatmentSteps:`, !!treatment.treatmentData?.treatmentSteps);
        console.log(`  - Steps count:`, treatment.treatmentData?.treatmentSteps?.length || 0);
        console.log(`  - Has maintenanceSchedule:`, !!treatment.treatmentData?.maintenanceSchedule);
        console.log(`  - Maintenance count:`, treatment.treatmentData?.maintenanceSchedule?.length || 0);

        furniture.push({
          id: treatment.id,
          name: treatment.title,
          status: treatment.defectType,
          icon: getFurnitureIcon(treatment.furnitureType),
          image: treatment.image,
          treatmentData: treatment.treatmentData,
          progress: treatment.progress || 0,
        });

        // Process treatment steps
        if (treatment.treatmentData?.treatmentSteps) {
          treatment.treatmentData.treatmentSteps.forEach((step: any, index: number) => {
            console.log(`  📋 Step ${index + 1}: ${step.title}`);
            console.log(`     - Has scheduledDate:`, !!step.scheduledDate);
            console.log(`     - scheduledDate value:`, step.scheduledDate);
            
            if (step.scheduledDate) {
              const dateKey = formatDateKey(new Date(step.scheduledDate));
              console.log(`     - Date key:`, dateKey);
              
              if (!calendarEvents[dateKey]) {
                calendarEvents[dateKey] = [];
              }
              calendarEvents[dateKey].push({
                date: step.scheduledDate,
                title: step.title,
                description: step.description,
                furnitureName: treatment.title,
                type: 'treatment',
              });
            }
          });
        }

        // Process maintenance schedule
        if (treatment.treatmentData?.maintenanceSchedule) {
          treatment.treatmentData.maintenanceSchedule.forEach((maintenance: any, index: number) => {
            console.log(`  🔧 Maintenance ${index + 1}: ${maintenance.title}`);
            console.log(`     - Has scheduledDate:`, !!maintenance.scheduledDate);
            console.log(`     - scheduledDate value:`, maintenance.scheduledDate);
            
            if (maintenance.scheduledDate) {
              const dateKey = formatDateKey(new Date(maintenance.scheduledDate));
              console.log(`     - Date key:`, dateKey);
              
              if (!calendarEvents[dateKey]) {
                calendarEvents[dateKey] = [];
              }
              calendarEvents[dateKey].push({
                date: maintenance.scheduledDate,
                title: maintenance.title,
                description: maintenance.description,
                furnitureName: treatment.title,
                type: 'maintenance',
                priority: maintenance.priority,
              });
            }
          });
        }
      });

      setFurnitureItems(furniture);
      setEvents(calendarEvents);
      
      // Debug logging
      if (__DEV__) {
        const totalEvents = Object.keys(calendarEvents).length;
        const eventSummary = Object.entries(calendarEvents).map(([date, evts]) => 
          `${date}: ${evts.length} event(s)`
        ).join('\n');
        console.log(`📅 Loaded ${totalEvents} days with events:\n${eventSummary}`);
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load maintenance schedule');
      setFurnitureItems([]);
      setEvents({});
    } finally {
      setLoading(false);
    }
  };

  const formatDateKey = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getFurnitureIcon = (type: string): string => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('chair')) return 'easel-outline';
    if (lowerType.includes('table')) return 'grid-outline';
    return 'cube-outline';
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay, daysInMonth };
  };

  const isToday = (dayNumber: number) => {
    const today = new Date();
    return (
      dayNumber === today.getDate() &&
      currentMonth.getMonth() === today.getMonth() &&
      currentMonth.getFullYear() === today.getFullYear()
    );
  };

  const getEventForDay = (dayNumber: number): CalendarEvent[] => {
    const dateKey = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`;
    const dayEvents = events[dateKey] || [];
    
    if (selectedFurniture) {
      return dayEvents.filter(e => {
        const furniture = furnitureItems.find(f => f.name === e.furnitureName);
        return furniture?.id === selectedFurniture;
      });
    }
    
    return dayEvents;
  };

  const handleDayClick = (dayNumber: number, dayEvents: CalendarEvent[]) => {
    if (dayEvents.length > 0) {
      setSelectedDayNumber(dayNumber);
      setSelectedDayEvents(dayEvents);
      setShowDayEventsModal(true);
    }
  };

  const handleFurnitureClick = (furnitureId: string) => {
    const furniture = furnitureItems.find(f => f.id === furnitureId);
    if (furniture) {
      setSelectedFurnitureDetails(furniture);
      setShowDetailsModal(true);
    }
    // Do NOT filter calendar - removed: setSelectedFurniture(selectedFurniture === furnitureId ? null : furnitureId);
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const { firstDay, daysInMonth } = getDaysInMonth(currentMonth);
  const monthName = currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' });

  const renderCalendar = () => {
    const days = [];
    const totalCells = 42;
    let daysWithEvents = 0;

    for (let i = 0; i < totalCells; i++) {
      const dayNumber = i - firstDay + 1;
      const isValidDay = dayNumber > 0 && dayNumber <= daysInMonth;
      const isTodayDay = isValidDay && isToday(dayNumber);
      const dayEvents = isValidDay ? getEventForDay(dayNumber) : [];
      const hasEvents = dayEvents.length > 0;

      if (hasEvents) {
        daysWithEvents++;
        if (__DEV__) {
          console.log(`📅 Day ${dayNumber}: ${dayEvents.length} events`, dayEvents.map(e => e.type));
        }
      }

      // Count event types
      const treatmentCount = dayEvents.filter(e => e.type === 'treatment').length;
      const maintenanceCount = dayEvents.filter(e => e.type === 'maintenance').length;

      days.push(
        <Pressable
          key={i}
          style={[
            styles.calendarDay,
            !isValidDay && styles.emptyDay,
            isTodayDay && styles.todayDay,
          ]}
          onPress={() => {
            if (isValidDay && hasEvents) {
              console.log(`🔔 Clicked day ${dayNumber} with ${dayEvents.length} events`);
              handleDayClick(dayNumber, dayEvents);
            }
          }}
          disabled={!isValidDay}
        >
          {isValidDay && (
            <>
              <Text style={[styles.dayNumber, isTodayDay && styles.todayDayNumber]}>
                {dayNumber}
              </Text>
              {hasEvents && (
                <View style={styles.eventsContainer}>
                  {treatmentCount > 0 && (
                    <View style={[styles.eventDot, styles.treatmentDot]} />
                  )}
                  {maintenanceCount > 0 && (
                    <View style={[styles.eventDot, styles.maintenanceDot]} />
                  )}
                </View>
              )}
            </>
          )}
        </Pressable>
      );
    }

    if (__DEV__) {
      console.log(`📊 Calendar rendered: ${daysWithEvents} days with events visible`);
    }

    return days;
  };

  const getProgressColor = (progress: number): string => {
    if (progress >= 75) return '#4CAF50';
    if (progress >= 50) return '#FF9800';
    return '#2196F3';
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Maintenance Schedule</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5D4E37" />
          <Text style={styles.loadingText}>Loading schedule...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Maintenance Schedule</Text>
        {!loading && furnitureItems.length > 0 && (
          <Pressable 
            style={[styles.migrateButton, Object.keys(events).length === 0 && styles.migrateButtonHighlight]} 
            onPress={migrateTreatmentDates}
            disabled={isMigrating}
          >
            {isMigrating ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="calendar-outline" size={20} color="#FFFFFF" />
                {Object.keys(events).length === 0 && (
                  <View style={styles.migrateBadge} />
                )}
              </>
            )}
          </Pressable>
        )}
      </View>

      {/* Furniture List - Scrollable */}
      <View style={styles.furnitureSection}>
        <Text style={styles.sectionTitle}>My Furniture</Text>

        {furnitureItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color="#CCCCCC" />
            <Text style={styles.emptyTitle}>No furniture yet</Text>
            <Text style={styles.emptyText}>
              Scan your furniture to start tracking maintenance
            </Text>
            <TouchableOpacity
              style={styles.scanButton}
              onPress={() => router.push('/(tabs)/scan')}
            >
              <Text style={styles.scanButtonText}>Scan Now</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.furnitureScrollContent}
          >
            {furnitureItems.map((item) => (
              <Pressable
                key={item.id}
                style={[
                  styles.furnitureCard,
                  selectedFurniture === item.id && styles.selectedFurniture,
                ]}
                onPress={() => handleFurnitureClick(item.id)}
              >
                <View style={styles.furnitureIconContainer}>
                  <Ionicons name={item.icon as any} size={32} color="#5D4E37" />
                </View>
                <Text style={styles.furnitureName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.furnitureStatus} numberOfLines={1}>{item.status}</Text>
                <View style={styles.progressMini}>
                  <View
                    style={[
                      styles.progressMiniFill,
                      {
                        width: `${item.progress}%`,
                        backgroundColor: getProgressColor(item.progress),
                      },
                    ]}
                  />
                </View>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Calendar - Fixed */}
      <View style={styles.calendarSection}>
        <View style={styles.monthHeader}>
          <Pressable style={styles.monthNavButton} onPress={goToPreviousMonth}>
            <Ionicons name="chevron-back" size={24} color="#5D4E37" />
          </Pressable>
          <Text style={styles.monthTitle}>{monthName}</Text>
          <Pressable style={styles.monthNavButton} onPress={goToNextMonth}>
            <Ionicons name="chevron-forward" size={24} color="#5D4E37" />
          </Pressable>
        </View>

        <View style={styles.calendar}>
          <View style={styles.weekHeader}>
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
              <Text key={day} style={styles.weekDay}>
                {day}
              </Text>
            ))}
          </View>
          <View style={styles.calendarGrid}>{renderCalendar()}</View>
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, styles.treatmentDot]} />
            <Text style={styles.legendText}>Treatment</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, styles.maintenanceDot]} />
            <Text style={styles.legendText}>Maintenance</Text>
          </View>
        </View>
      </View>

      {/* Details Modal */}
      <Modal
        visible={showDetailsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={() => setShowDetailsModal(false)}
            >
              <Ionicons name="close" size={24} color="#666666" />
            </Pressable>

            {selectedFurnitureDetails && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <Ionicons
                    name={selectedFurnitureDetails.icon as any}
                    size={48}
                    color="#5D4E37"
                  />
                  <Text style={styles.modalTitle}>{selectedFurnitureDetails.name}</Text>
                  <Text style={styles.modalSubtitle}>{selectedFurnitureDetails.status}</Text>
                </View>

                {selectedFurnitureDetails.image && (
                  <Image
                    source={{ uri: selectedFurnitureDetails.image }}
                    style={styles.modalImage}
                  />
                )}

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Treatment Progress</Text>
                  <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${selectedFurnitureDetails.progress}%`,
                            backgroundColor: getProgressColor(selectedFurnitureDetails.progress),
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.progressText}>
                      {selectedFurnitureDetails.progress}% Complete
                    </Text>
                  </View>
                </View>

                {selectedFurnitureDetails.treatmentData?.treatmentSteps && (
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Treatment Steps</Text>
                    {selectedFurnitureDetails.treatmentData.treatmentSteps.map(
                      (step: any, index: number) => (
                        <View key={index} style={styles.stepItem}>
                          <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>{index + 1}</Text>
                          </View>
                          <View style={styles.stepContent}>
                            <Text style={styles.stepTitle}>{step.title}</Text>
                            {step.scheduledDate && (
                              <Text style={styles.stepDate}>
                                📅{' '}
                                {new Date(step.scheduledDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </Text>
                            )}
                          </View>
                        </View>
                      )
                    )}
                  </View>
                )}

                {selectedFurnitureDetails.treatmentData?.maintenanceSchedule &&
                  selectedFurnitureDetails.treatmentData.maintenanceSchedule.length > 0 && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Upcoming Maintenance</Text>
                      {selectedFurnitureDetails.treatmentData.maintenanceSchedule
                        .slice(0, 3)
                        .map((maintenance: any, index: number) => (
                          <View key={index} style={styles.maintenanceItem}>
                            <Text style={styles.maintenanceIcon}>
                              {maintenance.priority === 'high'
                                ? '🔴'
                                : maintenance.priority === 'medium'
                                ? '🟡'
                                : '🟢'}
                            </Text>
                            <View style={styles.maintenanceContent}>
                              <Text style={styles.maintenanceTitle}>{maintenance.title}</Text>
                              <Text style={styles.maintenanceDate}>
                                {new Date(maintenance.scheduledDate).toLocaleDateString('en-US', {
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </Text>
                            </View>
                          </View>
                        ))}
                    </View>
                  )}

                <TouchableOpacity
                  style={styles.closeModalButton}
                  onPress={() => setShowDetailsModal(false)}
                >
                  <Text style={styles.closeModalButtonText}>Close</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Day Events Modal */}
      <Modal
        visible={showDayEventsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDayEventsModal(false)}
      >
        <View style={styles.dayModalOverlay}>
          <View style={styles.dayModalContent}>
            <View style={styles.dayModalHeader}>
              <Text style={styles.dayModalTitle}>
                {currentMonth.toLocaleString('default', { month: 'long' })} {selectedDayNumber}, {currentMonth.getFullYear()}
              </Text>
              <Pressable
                style={styles.dayModalClose}
                onPress={() => setShowDayEventsModal(false)}
              >
                <Ionicons name="close" size={24} color="#666666" />
              </Pressable>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              style={styles.dayModalScrollView}
              contentContainerStyle={styles.dayModalScrollContent}
            >
              {/* Group events by furniture name */}
              {Object.entries(
                selectedDayEvents.reduce((acc, event) => {
                  if (!acc[event.furnitureName]) {
                    acc[event.furnitureName] = [];
                  }
                  acc[event.furnitureName].push(event);
                  return acc;
                }, {} as { [key: string]: CalendarEvent[] })
              ).map(([furnitureName, events], groupIndex) => (
                <View key={groupIndex}>
                  {/* Furniture Name Header */}
                  <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    paddingVertical: 12,
                    paddingHorizontal: 4,
                    marginTop: groupIndex > 0 ? 16 : 0,
                  }}>
                    <Ionicons name="cube-outline" size={18} color="#5D4E37" />
                    <Text style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: '#5D4E37',
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}>
                      {furnitureName}
                    </Text>
                    <View style={{
                      flex: 1,
                      height: 1,
                      backgroundColor: '#E8DCC4',
                      marginLeft: 8,
                    }} />
                    <Text style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: '#666666',
                    }}>
                      {events.length} {events.length === 1 ? 'task' : 'tasks'}
                    </Text>
                  </View>

                  {/* Events for this furniture */}
                  {events.map((event, index) => (
                    <View key={index} style={styles.dayEventItem}>
                      <View style={styles.dayEventIconContainer}>
                        <Text style={styles.dayEventIcon}>
                          {event.type === 'maintenance' ? '🔧' : '🧴'}
                        </Text>
                      </View>
                      <View style={styles.dayEventContent}>
                        <View style={styles.dayEventHeader}>
                          <View
                            style={[
                              styles.dayEventBadge,
                              event.type === 'maintenance' ? styles.maintenanceBadge : styles.treatmentBadge,
                            ]}
                          >
                            <Text style={styles.dayEventBadgeText}>
                              {event.type === 'maintenance' ? 'Maintenance' : 'Treatment'}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.dayEventTitle}>{event.title}</Text>
                        <Text style={styles.dayEventDescription}>{event.description}</Text>
                        {event.priority && (
                          <View style={styles.dayEventPriority}>
                            <Text style={styles.dayEventPriorityIcon}>
                              {event.priority === 'high' ? '🔴' : event.priority === 'medium' ? '🟡' : '🟢'}
                            </Text>
                            <Text style={styles.dayEventPriorityText}>
                              {event.priority.charAt(0).toUpperCase() + event.priority.slice(1)} Priority
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>

            <View style={styles.dayModalFooter}>
              <TouchableOpacity
                style={styles.dayModalButton}
                onPress={() => setShowDayEventsModal(false)}
              >
                <Text style={styles.dayModalButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
