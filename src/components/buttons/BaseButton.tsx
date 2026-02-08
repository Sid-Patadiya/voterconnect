import { StyleSheet, Text, View, TouchableOpacity, TouchableOpacityProps, StyleProp, TextStyle, ActivityIndicator } from 'react-native'
import React, { memo, useContext } from 'react'
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';

interface BaseCircularButtonProps extends TouchableOpacityProps {
  label: string;
  icon?: boolean;
  externalLabelStyle?: StyleProp<TextStyle>;
  isLoading?: boolean;
}

const BaseButton: React.FC<BaseCircularButtonProps> = ({ label, onPress, style, externalLabelStyle, isLoading }: BaseCircularButtonProps) => {

  const contextValue = useContext(ThemeContext);

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      activeOpacity={0.8}
      accessibilityRole={'button'}
      accessible={true}
      onPress={(e) => onPress && onPress(e)}
    >
      {
        isLoading ?
          <ActivityIndicator size={'small'} color={Colors.dark.WHITE} />
          :
          <Text style={[styles.labelStyle, externalLabelStyle]}>{label}</Text>
      }
    </TouchableOpacity>
  )
}

export default BaseButton;

const styling = (theme: 'dark' | 'light') => StyleSheet.create({
  container: {
    height: moderateScale(50),
    width: '100%',
    borderRadius: moderateScale(50),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    gap: moderateScale(10),
    flexDirection: 'row'
  },
  labelStyle: {
    fontFamily: Fonts.Medium,
    fontSize: moderateScale(18),
    color: Colors[theme].TEXT,
    textAlign: 'center'
  }
});