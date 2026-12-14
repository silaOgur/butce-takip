import { createDrawerNavigator } from '@react-navigation/drawer';

import { MenuButton } from '../components/MenuButton';
import { HomeScreen } from '../screens/HomeScreen';
import { MonthlyComparisonScreen } from '../screens/MonthlyComparisonScreen';
import { TransactionDetailsScreen } from '../screens/TransactionDetailsScreen';
import type { RootDrawerParamList } from './types';
import { TransactionEntryButton } from '../state/TransactionEntryProvider';

const Drawer = createDrawerNavigator<RootDrawerParamList>();

export function AppNavigator() {
  return (
    <Drawer.Navigator
      initialRouteName="Home"
      backBehavior="history"
      screenOptions={({ navigation }) => ({
        drawerPosition: 'left',
        drawerType: 'front',
        drawerActiveTintColor: '#166454',
        drawerActiveBackgroundColor: '#E8F0EC',
        drawerInactiveTintColor: '#52665E',
        drawerLabelStyle: { fontSize: 15 },
        headerTitleStyle: { fontSize: 16, fontWeight: '600' },
        headerTitleAlign: 'left',
        headerLeft: () => <MenuButton onPress={() => navigation.toggleDrawer()} />,
      })}
    >
      <Drawer.Screen name="Home" component={HomeScreen} options={{ title: 'Ana Sayfa' }} />
      <Drawer.Screen
        name="TransactionDetails"
        component={TransactionDetailsScreen}
        options={{ title: 'Gelir ve Gider Detayları' }}
      />
      <Drawer.Screen
        name="MonthlyComparison"
        component={MonthlyComparisonScreen}
        options={{ title: 'Aylık Karşılaştırma', headerRight: () => <TransactionEntryButton /> }}
      />
    </Drawer.Navigator>
  );
}
