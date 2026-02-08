import {ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import React, {useState, useContext, useCallback, useRef} from 'react';
import {RootStackScreenProps} from '@utils/navigation';
import BaseLayout from '@components/containers/BaseLayout';
import {
  Colors,
  DEVICE_HEIGHT,
  DEVICE_WIDTH,
  Fonts,
  moderateScale,
} from '@utils/theme';
import {useTranslation} from 'react-i18next';
import {useStore} from '@store/store';
import {ThemeContext} from '@context/ThemeContext';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BaseTextInput from '@components/others/BaseTextInput';
import BaseButton from '@components/buttons/BaseButton';
import {
  Logger,
  displayErrorMessage,
  triggerToastMessage,
} from '@services/index';
import {changePasswordApi} from '@services/apis';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import { axiosInstance } from '@utils/api';

const ChangePasswordScreen: React.FC<
  RootStackScreenProps<'ChangePasswordScreen'>
> = ({navigation,route}) => {
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');
  const [details, setDetails] = useState<{
    oldPassword: string;
    newPassword: string;
    confimeNewPassword: string;
  }>({
    oldPassword: '',
    newPassword: '',
    confimeNewPassword: '',
  });
  const passwordRef = useRef<TextInput>(null);
  const passwordRef2 = useRef<TextInput>(null);
  const paramDetails = route.params.details;

  const {t} = useTranslation();
  const contextValue = useContext(ThemeContext);

  const handleOnPress = useCallback(() => {

    const FINAL_NEW_PASSWORD = details.newPassword.replace(/\s+/g, ' ').trim();
    const FINAL_CONFIRM_PASSWORD = details.confimeNewPassword
      .replace(/\s+/g, ' ')
      .trim();

    if (FINAL_NEW_PASSWORD.length === 0) {
      triggerToastMessage({
        message: t('messages:enter_new_password'),
        type: 'warning',
      });
      return;
    }

    if (FINAL_CONFIRM_PASSWORD !== FINAL_NEW_PASSWORD) {
      triggerToastMessage({
        message: t('messages:both_password'),
        type: 'warning',
      });
      return;
    }

    hanldlePasswordChange();
  }, [details]);

  const hanldlePasswordChange = async () => {
    try {

      setScreenStatus('screen-loading');

      console.log("paramDetails?.token",paramDetails?.token)
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${paramDetails?.token}`;
      const result = (await changePasswordApi({ new_password: details.newPassword })).data;
      axiosInstance.defaults.headers.common.Authorization = null;

      console.log('RESULT', result);
      triggerToastMessage({
        message : t('messages:password_change_success'),
        type : 'success'
      });
      
      navigation.popToTop();
      setScreenStatus('success');
    } catch (error) {
      setScreenStatus('error');
      Logger('ChangePasswordScreen', error, true);
      displayErrorMessage(error);
    }
  };

  return (
    <BaseLayout>
      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: moderateScale(20),
          gap: moderateScale(50),
        }}
        keyboardShouldPersistTaps={'handled'}
        overScrollMode={'never'}>
        <View style={{gap: moderateScale(20)}}>

          <BaseTextInput
            inputRef={passwordRef}
            secureTextEntry={true}
            value={details.newPassword}
            blurOnSubmit={false}
            placeholder={t('placeholders:enter_new_password')}
            onChangeText={e => setDetails(prev => ({...prev, newPassword: e}))}
            onSubmitEditing={() => passwordRef2.current?.focus()}
            icon={() => {
              return (
                <Ionicons
                  name="lock-closed-outline"
                  size={moderateScale(22)}
                  color={Colors[contextValue?.currentAppTheme!].TEXT}
                />
              );
            }}
          />

          <BaseTextInput
            inputRef={passwordRef2}
            secureTextEntry={true}
            value={details.confimeNewPassword}
            placeholder={t('placeholders:enter_confirm_new_password')}
            onChangeText={e =>
              setDetails(prev => ({...prev, confimeNewPassword: e}))
            }
            icon={() => {
              return (
                <Ionicons
                  name="lock-closed-outline"
                  size={moderateScale(22)}
                  color={Colors[contextValue?.currentAppTheme!].TEXT}
                />
              );
            }}
          />
        </View>

        <BaseButton
          label={t('common:submit')}
          style={{
            backgroundColor: Colors.light.PRIMARY_COLOR,
            borderRadius: moderateScale(5),
          }}
          externalLabelStyle={{
            color: Colors.light.WHITE,
          }}
          onPress={handleOnPress}
        />
      </ScrollView>
    </BaseLayout>
  );
};

export default ChangePasswordScreen;