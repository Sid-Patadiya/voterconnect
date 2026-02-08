import {StyleSheet, Text, View} from 'react-native';
import React, { memo, useContext } from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import { useTranslation } from 'react-i18next';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { RootStackNavigationProps } from '@utils/navigation';
import { ThemeContext } from '@context/ThemeContext';
import { useNavigation } from '@react-navigation/native';

const UnauthAccountContainer : React.FC = () => {

    const navigation = useNavigation<RootStackNavigationProps>();
    const { t } = useTranslation();
    const contextValue = useContext(ThemeContext);
  
    const styles = styling(contextValue?.currentAppTheme!);

  return (
    <BaseLayout>
        <View style={styles.container}>
          <View style={{alignItems : 'center',gap : moderateScale(5)}}>
          <Text style={styles.titleTextStyle}>{t('common:guest_sign_in')}</Text>
          <Text style={styles.subtitleTextStyle}>{t('common:please_sign_in')}</Text>
          </View>

          <BaseTouchableButton
            onPress={() => navigation.navigate('SigninScreen')}
          >
            <Text style={styles.btnTextStyle}>{t('common:sign_in')}</Text>
          </BaseTouchableButton>
        </View>
      </BaseLayout>
  )
}

export default memo(UnauthAccountContainer);

const styling = (theme : 'dark' | 'light') => StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap : moderateScale(16)
    },
    titleTextStyle : {
      fontFamily : Fonts.Medium,
      fontSize : moderateScale(14),
      color : Colors[theme].TEXT
    },
    subtitleTextStyle : {
      fontFamily : Fonts.Medium,
      fontSize : moderateScale(14),
      color : Colors[theme].DARK_GREY_COLOR
    },
    btnTextStyle : {
      fontFamily : Fonts.Medium,
      fontSize : moderateScale(15),
      color : Colors[theme].SECONDARY_COLOR
    }
  });
  