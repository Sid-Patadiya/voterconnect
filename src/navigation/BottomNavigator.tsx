import { Dimensions } from 'react-native';
import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import {
  ChatScreen,
  EndorsementsScreen,
  EventCalendarScreen,
  NewsScreen,
  PaymentScreen,
  ProfileScreen,
  StancesScreen,
} from './Routes';
import { MaterialTopTabsParamList } from '@utils/navigation';
import CustomTabBar from '@components/navigation/CustomTabBar';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { moderateScale } from '@utils/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@store/store';

const Tab = createMaterialTopTabNavigator<MaterialTopTabsParamList>();

const BottomNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const toggleCurrentFocusedRoute = store.toggleCurrentFocusedRoute;

  return (
    <Tab.Navigator
      tabBarPosition={'bottom'}
      initialLayout={{
        width: Dimensions.get('window').width,
        height: moderateScale(70 + insets.bottom),
      }}
      screenOptions={{
        swipeEnabled : false,
        tabBarAllowFontScaling: false,
        tabBarScrollEnabled: true,
        tabBarBounces: true,
        lazy: true,
        lazyPlaceholder: () => <TabViewLazyLoader />,
      }}
      initialRouteName={'ProfileScreen'}
      tabBar={props => (<CustomTabBar {...props} />)}
      orientation={'horizontal'}
    >
      <Tab.Screen
        name="EventCalendarScreen"
        component={EventCalendarScreen}
        options={{
          tabBarIcon: ({ focused, color }) => {
            return (
              <Ionicons
                name="calendar-number-outline"
                size={moderateScale(30)}
                color={color}
              />
            );
          },
        }}
        listeners={{
          tabPress: () => toggleCurrentFocusedRoute(null),
          tabLongPress: () => toggleCurrentFocusedRoute(null),
          focus: () => toggleCurrentFocusedRoute(null)
        }}
      />
      <Tab.Screen
        name="StancesScreen"
        component={StancesScreen}
        options={{
          tabBarIcon: ({ focused, color }) => {
            return (
              <Ionicons name="cloudy" size={moderateScale(30)} color={color} />
            );
          },
        }}
        listeners={{
          tabPress: () => toggleCurrentFocusedRoute('StancesScreen'),
          tabLongPress: () => toggleCurrentFocusedRoute('StancesScreen'),
          focus: () => toggleCurrentFocusedRoute('StancesScreen')
        }}
      />
      <Tab.Screen
        name="NewsScreen"
        component={NewsScreen}
        options={{
          tabBarIcon: ({ focused, color }) => {
            return (
              <Ionicons
                name="newspaper-outline"
                size={moderateScale(30)}
                color={color}
              />
            );
          },
        }}
        listeners={{
          tabPress: () => toggleCurrentFocusedRoute('NewsScreen'),
          tabLongPress: () => toggleCurrentFocusedRoute('NewsScreen'),
          focus: () => toggleCurrentFocusedRoute('NewsScreen')
        }}
      />
      <Tab.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused, color }) => {
            return (
              <Ionicons name="person" size={moderateScale(30)} color={color} />
            );
          },
        }}
        listeners={{
          tabPress: () => toggleCurrentFocusedRoute('ProfileScreen'),
          tabLongPress: () => toggleCurrentFocusedRoute('ProfileScreen'),
          focus: () => toggleCurrentFocusedRoute('ProfileScreen')
        }}
      />
      <Tab.Screen
        name="ChatScreen"
        component={ChatScreen}
        options={{
          tabBarIcon: ({ focused, color }) => {
            return (
              <Ionicons name="chatbox" size={moderateScale(30)} color={color} />
            );
          },
        }}
        listeners={{
          tabPress: () => toggleCurrentFocusedRoute('ChatScreen'),
          tabLongPress: () => toggleCurrentFocusedRoute('ChatScreen'),
          focus: () => toggleCurrentFocusedRoute('ChatScreen')
        }}
      />
      <Tab.Screen
        name="PaymentScreen"
        component={PaymentScreen}
        options={{
          tabBarIcon: ({ focused, color }) => {
            return (
              <FontAwesome6
                name="circle-dollar-to-slot"
                size={moderateScale(30)}
                color={color}
              />
            );
          },
        }}
        listeners={{
          tabPress: () => toggleCurrentFocusedRoute('PaymentScreen'),
          tabLongPress: () => toggleCurrentFocusedRoute('PaymentScreen'),
          focus: () => toggleCurrentFocusedRoute('PaymentScreen')
        }}
      />
      <Tab.Screen
        name="EndorsementsScreen"
        component={EndorsementsScreen}
        options={{
          tabBarIcon: ({ focused, color }) => {
            return (
              <MaterialIcons
                name="handshake"
                size={moderateScale(35)}
                color={color}
              />
            );
          },
        }}
        listeners={{
          tabPress: () => toggleCurrentFocusedRoute(null),
          tabLongPress: () => toggleCurrentFocusedRoute(null),
          focus: () => toggleCurrentFocusedRoute(null)
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomNavigator;
