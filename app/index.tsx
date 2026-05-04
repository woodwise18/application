import { styles } from '@/styles/welcome.styles';
import { Redirect } from 'expo-router';

export default function WelcomeScreen() {
  // Redirect directly to login screen
  return <Redirect href="/login" />;
}
