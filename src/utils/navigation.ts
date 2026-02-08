import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import {
  MaterialTopTabNavigationProp,
  MaterialTopTabScreenProps,
} from '@react-navigation/material-top-tabs';
import {createNavigationContainerRef} from '@react-navigation/native';
import {NewsItemType, StanceItemType} from '@types';

export type RootStackParamList = {
  SplashScreen: undefined;
  SettingScreen: undefined;
  AccountScreen: undefined;
  UsersListScreen: undefined;
  NotificationScreen: undefined;
  ProfileEditScreen: undefined;
  MaterialBottomNavigator: undefined;
  StancesDisplayScreen: {stanceItem: StanceItemType};
  NewsDetailsScreen: {newsItem: NewsItemType};
  NewsWebDetails:{url:any},
  NewsEditScreen: {NewDetailsItem: NewsItemType | null};
  AddStancesScreen: {StancesDetailsItem: StanceItemType | null};
  SigninScreen: undefined;
  SignUpScreen: undefined;
  ForgotPasswordScreen: undefined;
  ChangePasswordScreen: {details: any};
  VerifyOTPScreen: {
    details: any;
    verificationType: 'REGISTRATION' | 'PASSWORD';
  };
  WebviewScreen: undefined;
  PaymentMethodScreen: undefined;
  AddPaymentMethodScreen: {data: any};
  CategoryListScreen: undefined;
  AccountEditScreen: undefined;
  AboutEditScreen: undefined;
};

export type MaterialTopTabsParamList = {
  ChatScreen: undefined;
  EndorsementsScreen: undefined;
  EventCalendarScreen: undefined;
  NewsScreen: undefined;
  PaymentScreen: undefined;
  ProfileScreen: undefined;
  StancesScreen: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TopTabScreenProps<T extends keyof MaterialTopTabsParamList> =
  MaterialTopTabScreenProps<MaterialTopTabsParamList, T>;

export type RootStackNavigationProps =
  NativeStackNavigationProp<RootStackParamList>;
export type MaterialTopNavigationProps =
  MaterialTopTabNavigationProp<MaterialTopTabsParamList>;

export const navigationRef = createNavigationContainerRef<RootStackParamList>();
