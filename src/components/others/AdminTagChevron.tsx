import {StyleSheet, Text, View} from 'react-native';
import React, {memo, useContext} from 'react';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import {ThemeContext} from '@context/ThemeContext';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';

const AdminTagChevron: React.FC = () => {
  const contextValue = useContext(ThemeContext);
  const {t} = useTranslation();

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <>
      <LinearGradient
        style={styles.container}
        colors={['#fb0b3b', '#ec009b', '#da00dd']}
        start={{x: 1, y: 0}}
        end={{x: 0, y: 0}}>
        <Text style={styles.labelStyle}>{t('common:admin')}</Text>
      </LinearGradient>
    </>
  );
};

export default AdminTagChevron;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors[theme].DARK_PINK,
      paddingVertical: moderateScale(3),
      paddingHorizontal: moderateScale(13),
      borderRadius: moderateScale(50),
    },
    labelStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(13),
      color: Colors[theme].WHITE,
    },
  });
