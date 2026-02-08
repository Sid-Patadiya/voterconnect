import React, { memo, useContext, useEffect } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { LOGO } from '@assets/images';
import { Colors, moderateScale } from '@utils/theme';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RootStackNavigationProps } from '@utils/navigation';
import { ThemeContext } from '@context/ThemeContext';
import { useStore } from '@store/store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BottomNavigatoeHeader: React.FC = () => {
  const navigation = useNavigation<RootStackNavigationProps>();
  const contextValue = useContext(ThemeContext);
  const store = useStore();
  const insets = useSafeAreaInsets();

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <View style={{ height: moderateScale(58 + insets.top),backgroundColor: Colors.dark.PRIMARY_COLOR, paddingTop: insets.top }}>
      <View style={[styles.container]}>
        <View
          style={{ flex: 0.35, justifyContent: 'center', alignItems: 'center' }}>
          <Image
            source={{
              uri: LOGO.uri,
            }}
            style={{
              height: moderateScale(58),
              width: moderateScale(90),
              aspectRatio: 1.6,
            }}
            resizeMode={'contain'}
          />
        </View>
        <View style={styles.secondContainer}>
          {(store.CurrentFocusedRoute === 'ProfileScreen' || store.CurrentFocusedRoute === 'PaymentScreen') &&
            store.userDetails?.role === 'SUPERADMIN' && (
              <BaseTouchableButton onPress={() => (store.CurrentFocusedRoute === 'ProfileScreen') ? navigation.navigate('ProfileEditScreen') : navigation.navigate('PaymentMethodScreen')}>
                <FontAwesome5
                  name="edit"
                  size={moderateScale(24)}
                  color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
                />
              </BaseTouchableButton>
            )}

          {(store.CurrentFocusedRoute === 'NewsScreen' || store.CurrentFocusedRoute === 'ChatScreen' || store.CurrentFocusedRoute === 'StancesScreen') &&
            (store.userDetails?.role === 'ADMIN' ||
              store.userDetails?.role === 'SUPERADMIN') && (
              <BaseTouchableButton
                onPress={() => {

                  if (store.CurrentFocusedRoute === 'NewsScreen') {
                    navigation.navigate('NewsEditScreen', { NewDetailsItem: null })
                  } else if (store.CurrentFocusedRoute === 'ChatScreen') {
                    navigation.navigate('CategoryListScreen')
                  } else {
                    navigation.navigate('AddStancesScreen', {
                      StancesDetailsItem: null,
                    })
                  }
                }}>
                <FontAwesome5
                  name="edit"
                  size={moderateScale(24)}
                  color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
                />
              </BaseTouchableButton>
            )}

          {store.userDetails !== null && (
            <BaseTouchableButton
              onPress={() => navigation.navigate('NotificationScreen')}>
              <Ionicons
                name="notifications-outline"
                size={moderateScale(25)}
                color={Colors[contextValue?.currentAppTheme!].TEXT}
              />
            </BaseTouchableButton>
          )}

          <BaseTouchableButton
            onPress={() => navigation.navigate('AccountScreen')}>
            <Ionicons
              name="person-circle-outline"
              size={moderateScale(25)}
              color={Colors[contextValue?.currentAppTheme!].TEXT}
            />
          </BaseTouchableButton>

          <BaseTouchableButton
            onPress={() => navigation.navigate('SettingScreen')}>
            <Ionicons
              name="settings-outline"
              size={moderateScale(24)}
              color={Colors[contextValue?.currentAppTheme!].TEXT}
            />
          </BaseTouchableButton>
        </View>
      </View>
    </View>
  );
};

export default BottomNavigatoeHeader;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      backgroundColor: Colors[theme].BACKGROUND,
      flexDirection: 'row',
      alignItems: 'stretch',
      zIndex: 2000,
      flex : 1
    },
    secondContainer: {
      flex: 0.65,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: moderateScale(18),
      paddingRight: moderateScale(21),
    },
  });
