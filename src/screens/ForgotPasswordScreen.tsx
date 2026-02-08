import { ScrollView, StyleSheet, Text, View } from 'react-native';
import React, { useState, useContext, useCallback } from 'react';
import { RootStackScreenProps } from '@utils/navigation';
import BaseLayout from '@components/containers/BaseLayout';
import {
  Colors,
  DEVICE_HEIGHT,
  DEVICE_WIDTH,
  Fonts,
  moderateScale,
} from '@utils/theme';
import { useTranslation } from 'react-i18next';
import { useStore } from '@store/store';
import { ThemeContext } from '@context/ThemeContext';
import BaseButton from '@components/buttons/BaseButton';
import {
  Logger,
  displayErrorMessage,
  triggerToastMessage,
} from '@services/index';
import { forgetPasswordApi, requestMobileNumberVerification } from '@services/apis/auth';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import { axiosInstance } from '@utils/api';
import PhoneNumberInput from '@components/others/PhoneNumberInput';

const ForgotPasswordScreen: React.FC<
  RootStackScreenProps<'ForgotPasswordScreen'>
> = ({ navigation }) => {

  const [phoneNumber, setPhoneNumber] = useState<string>('');

  const { t } = useTranslation();
  const contextValue = useContext(ThemeContext);
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');

  const handleOnPress = useCallback(async () => {
    try {

      const FINAL_NUMBER = phoneNumber.replace(/\s+/g, '').trim();

      if (FINAL_NUMBER.length === 0) {
        triggerToastMessage({
          message: t('messages:enter_phone_number'),
          type: 'warning',
        });
        return;
      }

      setScreenStatus('screen-loading')
      const phoneNumberVerificationStatus = await requestMobileNumberVerification({
        mobile: phoneNumber,
      })
      setScreenStatus('nothing')
      if(phoneNumberVerificationStatus?.data?.exist){
        navigation.navigate('VerifyOTPScreen', {details: {
          phoneNumber,
          ...(phoneNumberVerificationStatus?.data)
        }, verificationType : 'PASSWORD'});
      } else {
        triggerToastMessage({
          message: t('messages:number_not_exists'),
          type: 'warning',
        });
      }
    } catch (error) {
      setScreenStatus('error');
      Logger('ForgotPasswordScreen', error, true);
      displayErrorMessage(error);
    }
  }, [phoneNumber]);

  return (
    <BaseLayout>
      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: moderateScale(12),
          gap: moderateScale(50),
        }}
        keyboardShouldPersistTaps={'handled'}
        overScrollMode={'never'}>

        <PhoneNumberInput
          value={phoneNumber}
          placeholder={t('placeholders:enter_phone_number')}
          externelStyle={{
            width: '100%',
            alignSelf: 'center',
          }}
          onChangeText={(masked, unmasked, obfuscated) => {
            setPhoneNumber(unmasked)
          }}
        />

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

export default ForgotPasswordScreen;