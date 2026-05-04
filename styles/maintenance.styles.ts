import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F1E8',
  },
  header: {
    backgroundColor: '#3D2817',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 4,
    marginRight: 16,
  },
  migrateButton: {
    padding: 8,
    marginLeft: 8,
    position: 'relative',
  },
  migrateButtonHighlight: {
    backgroundColor: 'rgba(255, 152, 0, 0.3)',
    borderRadius: 8,
  },
  migrateBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF9800',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
  },
  content: {
    flex: 1,
  },
  
  // Loading State
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#666666',
  },
  
  // Section
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C2C2C',
    marginBottom: 16,
  },

  // Furniture Section (Top - Scrollable)
  furnitureSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingLeft: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DCC4',
  },
  furnitureScrollContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  furnitureIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F5F1E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  progressMini: {
    height: 4,
    backgroundColor: '#E8DCC4',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressMiniFill: {
    height: '100%',
    borderRadius: 2,
  },

  // Calendar Section (Bottom - Fixed)
  calendarSection: {
    flex: 1,
    padding: 20,
    minHeight: 450,
  },

  // Legend
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E8DCC4',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  
  // Empty State
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C2C2C',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
  },
  scanButton: {
    backgroundColor: '#5D4E37',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Furniture List
  furnitureList: {
    gap: 12,
  },
  furnitureCard: {
    width: 120,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E8DCC4',
    alignItems: 'center',
  },
  selectedFurniture: {
    borderColor: '#5D4E37',
    backgroundColor: '#FFF8E7',
  },
  furnitureInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  furnitureText: {
    flex: 1,
  },
  furnitureName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C2C2C',
    marginBottom: 4,
    textAlign: 'center',
  },
  furnitureStatus: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  
  // Calendar
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  monthNavButton: {
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C2C2C',
  },
  calendar: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  weekDay: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#5D4E37',
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    minHeight: 50,
  },
  emptyDay: {
    opacity: 0,
  },
  todayDay: {
    backgroundColor: '#E8F5E9',
  },
  eventDay: {
    backgroundColor: '#FFF8E7',
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C2C2C',
    marginBottom: 4,
  },
  todayDayNumber: {
    color: '#4CAF50',
    fontWeight: '700',
  },
  eventsContainer: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  treatmentDot: {
    backgroundColor: '#2196F3',
  },
  maintenanceDot: {
    backgroundColor: '#FF9800',
  },
  moreEvents: {
    fontSize: 8,
    color: '#666666',
    fontWeight: '600',
  },
  
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 4,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C2C2C',
    marginTop: 12,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
    textAlign: 'center',
  },
  modalImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 24,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C2C2C',
    marginBottom: 12,
  },
  
  // Progress
  progressContainer: {
    gap: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E8DCC4',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  
  // Steps
  stepItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#5D4E37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C2C2C',
    marginBottom: 4,
  },
  stepDate: {
    fontSize: 14,
    color: '#666666',
  },
  
  // Maintenance
  maintenanceItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    backgroundColor: '#F5F1E8',
    padding: 12,
    borderRadius: 12,
  },
  maintenanceIcon: {
    fontSize: 24,
  },
  maintenanceContent: {
    flex: 1,
  },
  maintenanceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C2C2C',
    marginBottom: 4,
  },
  maintenanceDate: {
    fontSize: 14,
    color: '#666666',
  },
  
  // Close Button
  closeModalButton: {
    backgroundColor: '#5D4E37',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  closeModalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Day Events Modal
  dayModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dayModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '100%',
    height: 500,
    flexDirection: 'column',
  },
  dayModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DCC4',
  },
  dayModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C2C2C',
    flex: 1,
  },
  dayModalClose: {
    padding: 4,
  },
  dayModalScrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  dayModalScrollContent: {
    paddingVertical: 16,
  },
  dayModalFooter: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#E8DCC4',
  },
  dayEventItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F5F1E8',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#5D4E37',
  },
  dayEventIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayEventIcon: {
    fontSize: 24,
  },
  dayEventContent: {
    flex: 1,
  },
  dayEventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayEventFurniture: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
    textTransform: 'uppercase',
  },
  dayEventBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  treatmentBadge: {
    backgroundColor: '#E3F2FD',
  },
  maintenanceBadge: {
    backgroundColor: '#FFF3E0',
  },
  dayEventBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#5D4E37',
  },
  dayEventTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C2C2C',
    marginBottom: 4,
  },
  dayEventDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 8,
  },
  dayEventPriority: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dayEventPriorityIcon: {
    fontSize: 14,
  },
  dayEventPriorityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
  },
  dayModalButton: {
    backgroundColor: '#5D4E37',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  dayModalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
