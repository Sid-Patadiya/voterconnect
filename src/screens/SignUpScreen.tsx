import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import React, {
  useRef,
  useState,
  useContext,
  useCallback,
  memo,
  createRef,
} from 'react';
import { RootStackParamList, RootStackScreenProps } from '@utils/navigation';
import BaseLayout from '@components/containers/BaseLayout';
import {
  Colors,
  Fonts,
  moderateScale,
} from '@utils/theme';
import { useTranslation } from 'react-i18next';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import BaseButton from '@components/buttons/BaseButton';
import BaseTextInput from '@components/others/BaseTextInput';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ThemeContext } from '@context/ThemeContext';
import {
  Logger,
  displayErrorMessage,
  triggerToastMessage,
  validatePhoneNumber,
} from '@services/index';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import { useStore } from '@store/store';
import PhoneNumberInput from '@components/others/PhoneNumberInput';
import { requestMobileNumberVerification } from '@services/apis/auth';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

const ROUTE_NAME = 'SignUpScreen';

const SignUpScreen: React.FC<RootStackScreenProps<'SignUpScreen'>> = ({
  navigation,
}) => {
  const { t } = useTranslation();
  const contextValue = useContext(ThemeContext);
  const store = useStore();
  const styles = styling(contextValue?.currentAppTheme!);

  const inputRefs = new Array(3).fill('_').map(ele => createRef<TextInput>());
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');
  const [details, setDetails] = useState({
    phoneNumber: '',
    name: '',
    confirmPassword: '',
    password: '',
  });

  const handleSignUp = useCallback(async () => {
    const FINAL_NAME = details.name.replace(/\s+/g, ' ').trim();
    const FINAL_NUMBER = details.phoneNumber.replace(/\s+/g, '').trim();
    const FINAL_PASSWORD = details.password.replace(/\s+/g, '').trim();
    const FINAL_CONFIRM_PASSWORD = details.confirmPassword
      .replace(/\s+/g, '')
      .trim();

    try {
      if (FINAL_NAME.length == 0) {
        triggerToastMessage({
          message: t('messages:enter_name'),
          type: 'warning',
        });
        return;
      }

      if (FINAL_NUMBER.length == 0) {
        triggerToastMessage({
          message: t('messages:enter_phone_number'),
          type: 'warning',
        });
        return;
      }

      if (FINAL_PASSWORD.length == 0) {
        triggerToastMessage({
          message: t('messages:enter_password'),
          type: 'warning',
        });
        return;
      }

      if (FINAL_PASSWORD.length < 8) {
        triggerToastMessage({
          message: t('messages:enter_password_length'),
          type: 'warning',
        });
        return;
      }

      if (FINAL_PASSWORD !== FINAL_CONFIRM_PASSWORD) {
        triggerToastMessage({
          message: t('messages:both_password'),
          type: 'warning',
        });
        return;
      }

      const body = {
        name: details.name,
        mobile: details.phoneNumber,
        password: details.password,
        confirmPassword: details.confirmPassword,
      };

      setScreenStatus('screen-loading')
      const phoneNumberVerificationStatus = await requestMobileNumberVerification({
        mobile: details.phoneNumber,
      })

      setScreenStatus('nothing')
      if (phoneNumberVerificationStatus?.data?.exist) {
        triggerToastMessage({
          message: t('messages:number_exists'),
          type: 'warning',
        });
      } else {
        navigation.navigate('VerifyOTPScreen', { details: body, verificationType: 'REGISTRATION' });
      }
    } catch (err) {
      setScreenStatus('error');
      Logger(ROUTE_NAME, JSON.stringify(err), true);
      displayErrorMessage(err);
    }
  }, [details]);

  return (
    <BaseLayout>
      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />
      <KeyboardAwareScrollView
        contentContainerStyle={{
          flexGrow: 1,
          gap: moderateScale(20),
          padding: moderateScale(20),
        }}
        overScrollMode={'never'}
        keyboardDismissMode={'interactive'}
        keyboardShouldPersistTaps={'handled'}
        showsVerticalScrollIndicator={false}
        bottomOffset={25}
      >
        <BaseTextInput
          value={details.name}
          placeholder={t('placeholders:enter_name')}
          externelStyle={styles.textInputContainerStyle}
          onChangeText={e => setDetails(prev => ({ ...prev, name: e }))}
          onSubmitEditing={() => inputRefs[0].current?.focus()}
          blurOnSubmit={false}
          keyboardType={'default'}
          icon={() => {
            return (
              <Ionicons
                name="person-outline"
                size={moderateScale(22)}
                color={Colors[contextValue?.currentAppTheme!].TEXT}
              />
            );
          }}
        />

        <PhoneNumberInput
          inputRef={inputRefs[0]}
          value={details.phoneNumber}
          placeholder={t('placeholders:enter_phone_number')}
          externelStyle={styles.textInputContainerStyle}
          onChangeText={(masked, unmasked, obfuscated) => {
            setDetails(prev => ({ ...prev, phoneNumber: unmasked }))
          }}
          onSubmitEditing={() => inputRefs[1].current?.focus()}
        />

        <BaseTextInput
          inputRef={inputRefs[1]}
          secureTextEntry={true}
          value={details.password}
          placeholder={t('placeholders:enter_password')}
          externelStyle={styles.textInputContainerStyle}
          blurOnSubmit={false}
          textContentType={'oneTimeCode'}
          onChangeText={e => setDetails(prev => ({ ...prev, password: e }))}
          onSubmitEditing={() => inputRefs[2].current?.focus()}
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
          inputRef={inputRefs[2]}
          secureTextEntry={true}
          value={details.confirmPassword}
          placeholder={t('placeholders:enter_confirm_password')}
          externelStyle={styles.textInputContainerStyle}
          onChangeText={e =>
            setDetails(prev => ({ ...prev, confirmPassword: e }))
          }
          textContentType={'oneTimeCode'}
          onSubmitEditing={() => Keyboard.dismiss()}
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
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-start',
            left: moderateScale(5),
            gap: moderateScale(5),
          }}>
          <Text
            style={{
              fontFamily: Fonts.Medium,
              fontSize: moderateScale(14),
              color: Colors[contextValue?.currentAppTheme!].TEXT,
            }}>
            {t('common:already_have_account')}
          </Text>
          <BaseTouchableButton onPress={() => navigation.goBack()}>
            <Text
              style={{
                fontFamily: Fonts.Medium,
                fontSize: moderateScale(14),
                color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
              }}>
              {t('common:sign_in')}
            </Text>
          </BaseTouchableButton>
        </View>

        <BaseButton
          label={t('common:sign_up')}
          style={{
            ...styles.textInputContainerStyle,
            backgroundColor: Colors.light.RED,
            marginVertical: moderateScale(18),
          }}
          externalLabelStyle={{ color: Colors.dark.WHITE }}
          onPress={handleSignUp}
        />
      </KeyboardAwareScrollView>
    </BaseLayout>
  );
};

export default SignUpScreen;
const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    titleHeaderStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(23),
      color: Colors[theme].BORDER,
    },
    subtitleHeaderStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(32),
      color: Colors[theme].WHITE,
    },
    cancelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(14),
      color: Colors[theme].WHITE,
    },
    svgContainer: {
      position: 'absolute',
      width: '100%',
      height: moderateScale(200),
      bottom: moderateScale(-100),
    },
    upperContainer: {
      height: moderateScale(250),
      backgroundColor: Colors.dark.RED,
      alignItems: 'center',
      justifyContent: 'center',
      gap: moderateScale(10),
    },
    textInputContainerStyle: {
      width: '100%',
      alignSelf: 'center',
    },
  });
