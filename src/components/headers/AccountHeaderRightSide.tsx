import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import React, { useCallback, useContext, useState } from 'react';
import { Colors, moderateScale } from '@utils/theme';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import { ThemeContext } from '@context/ThemeContext';
import { useTranslation } from 'react-i18next';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { useStore } from '@store/store';
import { AsyncStorageRemoveItem } from '@services/async';
import { TOKEN } from '@utils/constants';
import { axiosInstance } from '@utils/api';
import { Logger, triggerToastMessage } from '@services/index';
import { useNavigation } from '@react-navigation/native';
import { RootStackNavigationProps } from '@utils/navigation';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import { deleteAccount } from '@services/apis/auth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AccountHeaderRightSide: React.FC = () => {
  const theme = useContext(ThemeContext);
  const { t } = useTranslation();
  const store = useStore();
  const navigation = useNavigation<RootStackNavigationProps>();
  const insets = useSafeAreaInsets();

  const currentTheme = theme?.currentAppTheme!;

  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');

  const clearUserDetails = store.clearDetails;

  const handleLogout = useCallback(() => {
    Alert.alert(
      t('common:sign_out'),
      t('common:sign_out_warn'),
      [
        {
          text: t('common:cancel'),
          onPress: () => null,
          style: 'cancel',
        },
        {
          text: t('common:sign_out'),
          onPress: () => doLogOut(),
          style: 'default',
        },
      ],
      {
        cancelable: true,
      },
    );
  }, []);

  const handleDeleteAccount = useCallback(() => {
    Alert.alert(
      `${t('common:delete')} ${t('common:account')}`,
      t('common:delete_account_warn'),
      [
        {
          text: t('common:cancel'),
          onPress: () => null,
          style: 'cancel',
        },
        {
          text: t('common:delete'),
          onPress: () => onPressDeleteAccount(),
          style: 'default',
        },
      ],
      {
        cancelable: true,
      },
    );
  }, []);

  const doLogOut = async () => {
    try {
      setScreenStatus('screen-loading');

      await AsyncStorageRemoveItem(TOKEN);
      clearUserDetails();
      // navigation.pop(1);
      setScreenStatus('success');
    } catch (error) {
      setScreenStatus('error');
      Logger('AccountHeaderRightSide', error, true);
    }
  };

  const onPressDeleteAccount = async () => {
    try {
      setScreenStatus('screen-loading');

      const response = (await deleteAccount()).data;

      console.log("RESPOSEN", response);

      await AsyncStorageRemoveItem(TOKEN);
      clearUserDetails();
      navigation.pop(1);

      triggerToastMessage({
        type: 'success',
        message: t('common:account_delete_success'),
      })

      setScreenStatus('success');
    } catch (error) {
      setScreenStatus('error');
      Logger('AccountHeaderRightSide', error, true);
    }
  }

  if (store.userDetails === null) return null;

  return (
    <View style={[styles.container, { height: moderateScale(58 + insets.top)}]}>

      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <BaseTouchableButton onPress={handleDeleteAccount}>
        <AntDesign
          name="deleteuser"
          size={moderateScale(25)}
          color={Colors[currentTheme].RED}
        />
      </BaseTouchableButton>
      <BaseTouchableButton onPress={handleLogout}>
        <Feather
          name="log-out"
          size={moderateScale(24)}
          color={Colors[currentTheme].TEXT}
        />
      </BaseTouchableButton>
    </View>
  );
};

export default AccountHeaderRightSide;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: moderateScale(20),
    position: 'absolute',
    right: 0,
    marginRight: moderateScale(18),
  },
});
