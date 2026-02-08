import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '@utils/navigation';
import {
  BottomNavigator,
  SplashScreen,
  SettingScreen,
  AccountScreen,
  NotificationScreen,
  ProfileEditScreen,
  StancesDisplayScreen,
  AddStancesScreen,
  NewsDetailsScreen,
  SigninScreen,
  SignUpScreen,
  NewsEditScreen,
  ForgotPasswordScreen,
  ChangePasswordScreen,
  VerifyOTPScreen,
  WebviewScreen,
  PaymentMethodScreen,
  AddPaymentMethodScreen,
  UsersListScreen,
  CategoryListScreen,
  AccountEditScreen,
  AboutEditScreen
} from './Routes';
import BottomNavigatoeHeader from '@components/headers/BottomNavigatoeHeader';
import { Colors } from '@utils/theme';
import { useTranslation } from 'react-i18next';
import RootStackHeader from '@components/headers/RootStackHeader';
import AccountHeaderRightSide from '@components/headers/AccountHeaderRightSide';
import NewsWebDetails from '@screens/NewsWebDetails';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const { t } = useTranslation();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          header: props => <RootStackHeader {...props} />,
          animation: 'slide_from_right'
        }}>
        <Stack.Screen
          name="SplashScreen"
          component={SplashScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="SettingScreen"
          component={SettingScreen}
          options={{
            headerTitle: t('common:settings'),
          }}
        />
        <Stack.Screen
          name="AccountScreen"
          component={AccountScreen}
          options={{
            headerTitle: t('common:account'),
            headerRight: () => <AccountHeaderRightSide />
          }}
        />
        <Stack.Screen
          name="AccountEditScreen"
          component={AccountEditScreen}
          options={{
            headerTitle: `${t('common:edit')} ${t('common:account')}`,
          }}
        />
        <Stack.Screen
          name="SigninScreen"
          component={SigninScreen}
          options={{
            headerTitle: t('common:sign_in'),
            headerShown: false,
            statusBarColor: Colors.dark.RED
          }}
        />
        <Stack.Screen
          name="NotificationScreen"
          component={NotificationScreen}
          options={{
            headerTitle: t('common:notification'),
          }}
        />
        <Stack.Screen
          name="ProfileEditScreen"
          component={ProfileEditScreen}
          options={{
            headerTitle: 'Edit Profile',
          }}
        />
        <Stack.Screen
          name="StancesDisplayScreen"
          component={StancesDisplayScreen}
          options={({ route }) => ({
            headerTitle: route.params.stanceItem.name.slice(0, 20)
          })}
        />
        <Stack.Screen
          name="AddStancesScreen"
          component={AddStancesScreen}
          options={({ route }) => ({
            headerTitle: t('common:news_stances'),
          })}
        />
        <Stack.Screen
          name="MaterialBottomNavigator"
          component={BottomNavigator}
          options={{
            header: () => <BottomNavigatoeHeader />,
          }}
        />
        <Stack.Screen
          name="NewsDetailsScreen"
          component={NewsDetailsScreen}
          options={{
            headerTitle: t('common:news'),
          }}
        />
        <Stack.Screen
          name="NewsWebDetails"
          component={NewsWebDetails}
          // options={{
          //   headerTitle: t('common:news'),
          // }}
        />
        
        <Stack.Screen
          name="NewsEditScreen"
          component={NewsEditScreen}
          options={{
            headerTitle: t('common:news_post'),
          }}
        />
        <Stack.Screen
          name="SignUpScreen"
          component={SignUpScreen}
          options={{
            headerTitle: t('common:register'),
          }}
        />
        <Stack.Screen
          name="ForgotPasswordScreen"
          component={ForgotPasswordScreen}
          options={{
            headerTitle: t('common:forgot_password'),
          }}
        />
        <Stack.Screen
          name="ChangePasswordScreen"
          component={ChangePasswordScreen}
          options={{
            headerTitle: t('common:change_password'),
          }}
        />
        <Stack.Screen
          name="VerifyOTPScreen"
          component={VerifyOTPScreen}
          options={{
            headerTitle: t('common:verification'),
          }}
        />
        <Stack.Screen
          name="WebviewScreen"
          component={WebviewScreen}
          options={{
            headerTitle: t('placeholders:pay_with_winred'),
          }}
        />
        <Stack.Screen
          name="PaymentMethodScreen"
          component={PaymentMethodScreen}
          options={{
            headerTitle: t('common:payment_method')
          }}
        />
        <Stack.Screen
          name="AddPaymentMethodScreen"
          component={AddPaymentMethodScreen}
          options={{
            headerTitle: t('common:add_payment_method'),
          }}
        />
        <Stack.Screen
          name="UsersListScreen"
          component={UsersListScreen}
          options={{
            headerTitle: t('placeholders:app_users'),
          }}
        />
        <Stack.Screen
          name="CategoryListScreen"
          component={CategoryListScreen}
          options={{
            headerTitle: t('placeholders:category_list'),
          }}
        />
        <Stack.Screen
          name="AboutEditScreen"
          component={AboutEditScreen}
          options={{
            headerTitle: t('common:about'),
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
