import {ScrollView, StyleSheet, Text, View} from 'react-native';
import React, {useCallback, useContext, useState} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import CustomSwitch from '@components/others/CustomSwitch';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import {ThemeContext} from '@context/ThemeContext';
import {useTranslation} from 'react-i18next';
import { RootStackScreenProps } from '@utils/navigation';
import { AsyncStorageSetItem } from '@services/async';
import { APP_LANGUAGE } from '@utils/constants';

const SettingScreen : React.FC<RootStackScreenProps<'SettingScreen'>> = () => {
  const contextValue = useContext(ThemeContext);
  const {t, i18n} = useTranslation();

  const darkMode: boolean = contextValue?.currentAppTheme === 'dark';
  const showTabs: boolean = contextValue?.isShowTabs!;

  const toggleThemeMode = contextValue?.toggleDarkMode!;
  const toggleTabsDisplay = contextValue?.toggleShowTabs!;

  const handleLanguageChange = useCallback( async () => {
    const language = i18n.language === 'en' ? 'sp' : 'en';

    await AsyncStorageSetItem(APP_LANGUAGE,language);

    i18n.changeLanguage(language);
  }, []);

  const CURRENT_LANGUAGE =
    i18n.language == 'en' ? t('language:english') : t('language:spanish');

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <BaseLayout>
      <ScrollView
        overScrollMode={'never'}
        bounces={false}
        contentContainerStyle={styles.viewContainer}
      >
        <View style={styles.container}>
          <View style={{flex: 0.55, justifyContent: 'center'}}>
            <Text style={styles.labelStyle}>{t('common:dark_mode')}</Text>
          </View>
          <View
            style={{
              flex: 0.45,
              justifyContent: 'center',
              alignItems: 'flex-end',
            }}>
            <CustomSwitch status={darkMode} onChange={toggleThemeMode} />
          </View>
        </View>

        <View style={styles.container}>
          <View style={{flex: 0.55, justifyContent: 'center'}}>
            <Text style={styles.labelStyle}>{t('common:show_tabs')}</Text>
          </View>
          <View
            style={{
              flex: 0.45,
              justifyContent: 'center',
              alignItems: 'flex-end',
            }}>
            <CustomSwitch status={showTabs} onChange={toggleTabsDisplay} />
          </View>
        </View>

        <View style={styles.container}>
          <View style={{flex: 0.55, justifyContent: 'center'}}>
            <Text style={styles.labelStyle}>{t('common:dis_language')}</Text>
          </View>
          <View
            style={{
              flex: 0.45,
              justifyContent: 'center',
              alignItems: 'flex-end',
            }}>
            <BaseTouchableButton
              style={styles.languageBtnContainerStyle}
              onPress={handleLanguageChange}>
              <Text style={styles.languageStyle}>{CURRENT_LANGUAGE}</Text>
            </BaseTouchableButton>
          </View>
        </View>
      </ScrollView>
    </BaseLayout>
  );
};

export default SettingScreen;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      height: moderateScale(55),
      width: '100%',
      backgroundColor: Colors[theme].BACKGROUND,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      elevation: 1.5,
      shadowColor: Colors[theme].TEXT,
      borderRadius: moderateScale(12),
      borderWidth: 0.5,
      borderColor: Colors[theme].GREY,
      overflow: 'hidden',
      paddingHorizontal: moderateScale(15),
    },
    labelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(16),
      color: Colors[theme].TEXT,
      textAlign : 'left',
      backgroundColor: Colors[theme].BACKGROUND,
    },
    viewContainer: {
      flexGrow: 1,
      padding: moderateScale(15),
      backgroundColor: Colors[theme].BACKGROUND,
      gap: moderateScale(15),
    },
    languageBtnContainerStyle: {
      paddingVertical: moderateScale(6),
      paddingHorizontal: moderateScale(20),
      backgroundColor: '#E5E5E5',
      borderRadius: moderateScale(3),
    },
    languageStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(14),
      color: Colors[theme].BLACK,
      textTransform: 'capitalize',
    },
  });
