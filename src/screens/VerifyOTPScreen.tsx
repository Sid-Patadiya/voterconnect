import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import React, { useState, useContext, useCallback, useEffect, useRef } from 'react';
import { RootStackScreenProps } from '@utils/navigation';
import BaseLayout from '@components/containers/BaseLayout';
import {
  Colors,
  Fonts,
  moderateScale,
} from '@utils/theme';
import { useTranslation } from 'react-i18next';
import { useStore } from '@store/store';
import { ThemeContext } from '@context/ThemeContext';
import BaseButton from '@components/buttons/BaseButton';
import { triggerToastMessage } from '@services/index';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import { confirmCode, signInWithPhoneNumber } from '@services/firebase';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { signUpApi } from '@services/apis';
import { AsyncStorageSetItem } from '@services/async';
import { TOKEN } from '@utils/constants';

const VerifyOTPScreen: React.FC<
  RootStackScreenProps<'VerifyOTPScreen'>
> = ({ navigation, route }) => {

  const details = route.params.details;
  const verificationType = route.params.verificationType;

  const [otp, setOtp] = useState<string>(details?.otp || '');
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const confirmOTPRef = useRef<FirebaseAuthTypes.ConfirmationResult | null>(null);

  const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');

  const { t } = useTranslation();
  const contextValue = useContext(ThemeContext);
  const store = useStore();
  const styles = styling(contextValue?.currentAppTheme!);
  const storeUserDetails = store.storeDetails;

  useEffect(() => {

    (async () => {
      try {
        setScreenStatus('screen-loading');
        const contactNumber = `+1${details?.mobile}`;
        
        confirmOTPRef.current = await signInWithPhoneNumber(contactNumber)
        if (confirmOTPRef.current == null) {
          throw 'Some thing went wrong';
        }
        triggerToastMessage({
          message: t('messages:sent_otp_success'),
          type: 'success',
        });
        setScreenStatus('nothing')
      } catch (err) {
        setScreenStatus('nothing')
        triggerToastMessage({
          message: t('messages:something_went_wrong'),
          type: 'danger',
        });
        console.log(err)
      }
    })()

  }, [details]);

  const handleOnPress = async () => {

    try {
      if (otp.length < 6) {
        triggerToastMessage({
          message: t('messages:enter_otp'),
          type: 'warning',
        });
        return;
      }

      setScreenStatus('screen-loading');
      const verificationStatus = await confirmCode(otp, confirmOTPRef.current!)
      if (verificationStatus == null) {
        setScreenStatus('nothing');
        setTimeout(() => {
          triggerToastMessage({
            message: t('messages:invalid_otp'),
            type: 'warning',
          });
        }, 800);
        return
      }

      if (verificationType === 'REGISTRATION') {
        doUserSignUp()
      } else {
        setScreenStatus('nothing');
        setTimeout(() => {
          navigation.replace('ChangePasswordScreen', { details });
        }, 800);
      }
    } catch (error) {
      console.error("handleOnPress:[OTP VERIFICATION]", error);
    }

  }

  const doUserSignUp = async () => {
    try {
      const response = await signUpApi(JSON.stringify(details));

      storeUserDetails(response.data);
      await AsyncStorageSetItem(TOKEN, response.data.token);
      navigation.pop(3);
      triggerToastMessage({
        message: t('messages:register_success'),
        type: 'success',
      });
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      if (error?.response) {
        if (error?.response?.data) {
          const keysArr = Object.keys(error?.response?.data);
          if (keysArr.length > 0) {
            triggerToastMessage({
              message: error?.response?.data[keysArr[0]],
              type: 'danger',
            });
          } else {
            triggerToastMessage({
              message: t('messages:something_went_wrong'),
              type: 'danger',
            });
          }
        } else {
          triggerToastMessage({
            message: t('messages:something_went_wrong'),
            type: 'danger',
          });
        }
      } else {
        triggerToastMessage({
          message: t('messages:something_went_wrong'),
          type: 'danger',
        });
      }
    }
  }

  return (
    <BaseLayout>

      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: moderateScale(20),
          gap: moderateScale(50),
        }}
        overScrollMode={'never'}>
        <View>
          <Text style={styles.labelStyle}>Enter OTP for verification :</Text>
          <View
            style={[
              styles.container,
              {
                borderWidth: isFocused
                  ? moderateScale(1.3)
                  : moderateScale(0.8),
                borderColor: isFocused
                  ? Colors['dark'].SECONDARY_COLOR
                  : Colors['light'].GREY,
              },
            ]}>
            <TextInput
              value={otp}
              onChangeText={setOtp}
              maxLength={6}
              textAlign={'center'}
              keyboardType={'number-pad'}
              inputMode={'numeric'}
              cursorColor={Colors['dark'].SECONDARY_COLOR}
              style={styles.containerTextStyle}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
          </View>
        </View>

        <BaseButton
          label={t('common:verify')}
          style={styles.buttonStyle}
          externalLabelStyle={{ color: Colors.dark.WHITE }}
          onPress={() => handleOnPress()}
        />
      </ScrollView>
    </BaseLayout>
  );
};

export default VerifyOTPScreen;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      width: '70%',
      backgroundColor: Colors[theme!].BACKGROUND,
      paddingHorizontal: moderateScale(8),
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      height: moderateScale(50),
      borderRadius: moderateScale(5),
      elevation: 5,
      shadowColor: Colors[theme!].TEXT,
    },
    containerTextStyle: {
      fontFamily: Fonts.Bold,
      fontSize: moderateScale(18),
      color: Colors[theme!].TEXT,
      flex: 1,
      letterSpacing: 15
    },
    labelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(15),
      color: Colors[theme!].TEXT,
      marginBottom: moderateScale(12)
    },
    buttonStyle: {
      width: '100%',
      alignSelf: 'center',
      backgroundColor: Colors.light.PRIMARY_COLOR
    }
  });
