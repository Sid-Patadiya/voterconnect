import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useContext, useState } from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { useTranslation } from 'react-i18next';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { RootStackScreenProps } from '@utils/navigation';
import { ThemeContext } from '@context/ThemeContext';
import { DummyProfileImage } from '@assets/images';
import FastImage from 'react-native-fast-image';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useStore } from '@store/store';
import UnauthAccountContainer from '@components/containers/UnauthAccountContainer';
import { applyRoleChange } from '@services/apis/auth';
import { generateImageURL, Logger, triggerToastMessage } from '@services/index';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import ProfileLabelContainer from '@components/containers/ProfileLabelContainer';

const ROUTE_NAME = 'AccountScreen';

const AccountScreen: React.FC<RootStackScreenProps<'AccountScreen'>> = ({
  navigation,
}) => {
  const { t } = useTranslation();
  const contextValue = useContext(ThemeContext);
  const store = useStore();
  const styles = styling(contextValue?.currentAppTheme!);
  const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');

  if (store.userDetails === null) {
    return <UnauthAccountContainer />;
  }

  const onPressConfirm = async (Role: 'ADMIN' | 'VOLENTIER') => {
    try {

      setScreenStatus('screen-loading')

      const response = (await applyRoleChange({ requestFor: Role })).data;

      Logger(ROUTE_NAME, response);

      triggerToastMessage({
        type: 'success',
        message: t('common:editor_request_success')
      })
      setScreenStatus('success');
    } catch (err) {
      setScreenStatus('error');
      Logger(ROUTE_NAME, err, true);
    }
  };

  const handleApplyForVolunteerOrAdmin = (Role: 'ADMIN' | 'VOLENTIER') => {
    let ALERT_TITLE =
      Role === 'ADMIN'
        ? t('common:apply_for_admin')
        : t('common:apply_for_volunteer');
    let ALERT_DESCRIPTION =
      Role === 'ADMIN'
        ? t('common:apply_for_admin_warn')
        : t('common:apply_for_volunteer_warn');

    Alert.alert(ALERT_TITLE, ALERT_DESCRIPTION, [
      {
        text: t('common:cancel'),
        onPress: () => null,
        style: 'cancel',
      },
      {
        text: t('common:apply'),
        onPress: () => onPressConfirm(Role),
        style: 'default',
      },
    ]);
  };

  const ProfileView = () => {
    return (
      <View>
        <View style={styles.imageContainer}>
          <FastImage
            key={store?.userDetails?.profile}
            source={{
              uri: generateImageURL(store?.userDetails?.profile!) || DummyProfileImage.uri,
              priority: FastImage.priority.high
            }}
            style={{
              width: '100%',
              height: '100%',
            }}
          />
        </View>

        <BaseTouchableButton
          style={styles.buttonContainer}
          onPress={() => navigation.navigate('AccountEditScreen')}
        >
          <MaterialIcons
            name="edit"
            size={moderateScale(24)}
            color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
          />
        </BaseTouchableButton>
      </View>
    );
  };

  return (
    <BaseLayout>

      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <ScrollView
        style={{ flex: 1 }}
        overScrollMode={'never'}
        bounces={false}
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: moderateScale(15),
        }}
        showsVerticalScrollIndicator={false}>
        <ProfileView />

        <ProfileLabelContainer label={store.userDetails?.role || 'GUEST'} />

        <Text style={styles.nameLabelStyle}>
          {store.userDetails?.name || ''}
        </Text>

        <BaseTouchableButton
          onPress={() => navigation.navigate('ForgotPasswordScreen')}>
          <Text
            style={{
              fontFamily: Fonts.Regular,
              fontSize: moderateScale(14),
              color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
            }}>
            {t('common:forgot_password')} ?
          </Text>
        </BaseTouchableButton>

        {(store.userDetails?.role === 'SUPPORTER' || store.userDetails?.role === 'VOLENTIER') && (<BaseTouchableButton
          onPress={() => handleApplyForVolunteerOrAdmin('ADMIN')}>
          <Text
            style={{
              fontFamily: Fonts.Regular,
              fontSize: moderateScale(14),
              color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
            }}>
            {t('common:apply_for_admin')}
          </Text>
        </BaseTouchableButton>)}

        {store.userDetails?.role === 'SUPPORTER' && (<BaseTouchableButton
          onPress={() => handleApplyForVolunteerOrAdmin('VOLENTIER')}>
          <Text
            style={{
              fontFamily: Fonts.Regular,
              fontSize: moderateScale(14),
              color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
            }}>
            {t('common:apply_for_volunteer')}
          </Text>
        </BaseTouchableButton>)}

        {store.userDetails?.role === 'SUPERADMIN' && (<TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate('UsersListScreen')}
          style={styles.faviconContainer}>
          <FontAwesome
            name="users"
            size={moderateScale(22)}
            color={Colors[contextValue?.currentAppTheme!].WHITE}
          />
        </TouchableOpacity>)}
      </ScrollView>
    </BaseLayout>
  );
};

export default AccountScreen;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    imageContainer: {
      width: moderateScale(135),
      height: moderateScale(135),
      borderRadius: moderateScale(150 / 2),
      backgroundColor: Colors['dark'].GREY,
      borderWidth: 1,
      borderColor: Colors[theme].BORDER,
      overflow: 'hidden',
    },
    labelContainer: {
      height: moderateScale(30),
      width: moderateScale(170),
      borderRadius: moderateScale(4),
      backgroundColor: 'red',
      overflow: 'hidden',
    },
    labelContainerText: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(14.5),
      color: Colors[theme].WHITE,
      textAlign: 'center',
      textTransform: 'uppercase',
    },
    nameLabelStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(15),
      color: Colors[theme].TEXT,
      maxWidth: '70%',
      textAlign: 'center',
      textTransform: 'capitalize'
    },
    faviconContainer: {
      position: 'absolute',
      bottom: moderateScale(20),
      right: moderateScale(20),
      height: moderateScale(65),
      width: moderateScale(65),
      borderRadius: moderateScale(50),
      backgroundColor: Colors[theme].SECONDARY_COLOR,
      borderWidth: moderateScale(2),
      borderColor: Colors[theme].BORDER,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      width: moderateScale(40),
      height: moderateScale(40),
      aspectRatio: 1,
      borderRadius: moderateScale(50),
      backgroundColor: Colors[theme].WHITE,
      borderWidth: moderateScale(2),
      borderColor: Colors[theme].TEXT,
      position: 'absolute',
      top: 0,
      right: 0,
    }
  });
