import React, {useContext} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import {Image, ScrollView, StyleSheet, Text, View} from 'react-native';
import {ThemeContext} from '@context/ThemeContext';
import {useTranslation} from 'react-i18next';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import {useNavigation} from '@react-navigation/native';
import {RootStackNavigationProps} from '@utils/navigation';

const UnauthEventCalendarContainer: React.FC = () => {
  const navigation = useNavigation<RootStackNavigationProps>();

  const contextValue = useContext(ThemeContext);
  const {t} = useTranslation();
  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <BaseLayout>
      <View style={styles.container}>
        <View style={{alignItems: 'center', gap: moderateScale(5)}}>
          <Text style={styles.titleTextStyle}>{t('common:unauth_event_card_prompt')}</Text>
        </View>

        <BaseTouchableButton
          onPress={() => navigation.navigate('SigninScreen')}>
          <Text style={styles.btnTextStyle}>{t('common:sign_in')}</Text>
        </BaseTouchableButton>
      </View>
    </BaseLayout>
  );
};

export default UnauthEventCalendarContainer;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: moderateScale(16)
    },
    titleTextStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(14),
      color: Colors[theme].TEXT,
      textAlign : 'center',
      maxWidth : '70%'
    },
    subtitleTextStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(14),
      color: Colors[theme].DARK_GREY_COLOR,
    },
    btnTextStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(15),
      color: Colors[theme].SECONDARY_COLOR,
    },
  });
