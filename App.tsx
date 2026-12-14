import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/navigation/AppNavigator';
import { BudgetDatabaseProvider } from './src/db/BudgetDatabaseProvider';
import { BudgetDataProvider } from './src/state/BudgetDataProvider';
import { TransactionEntryProvider } from './src/state/TransactionEntryProvider';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#166454',
    background: '#F5F7F6',
    card: '#FFFFFF',
    text: '#182D27',
    border: '#DEE7E2',
  },
};

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <NavigationContainer theme={theme}>
          <StatusBar style="dark" />
          <BudgetDatabaseProvider><BudgetDataProvider><TransactionEntryProvider><AppNavigator /></TransactionEntryProvider></BudgetDataProvider></BudgetDatabaseProvider>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
