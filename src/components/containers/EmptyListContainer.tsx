import { StyleSheet, Text, View } from 'react-native'
import React, { memo, useContext } from 'react'
import FastImage from 'react-native-fast-image';
import { EMPTY_DATA } from '@assets/images';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import {ThemeContext} from '@context/ThemeContext';
import {useTranslation} from 'react-i18next';

const EmptyListContainer = () => {

    const contextValue = useContext(ThemeContext);
    const {t} = useTranslation();

  return (
    <View style={{flex : 1,alignItems:'center',justifyContent : 'center',gap:moderateScale(15)}}>
        <View>
            <FastImage
                source={{
                    uri : EMPTY_DATA.uri,
                    priority : FastImage.priority.high
                }}
                resizeMode={'contain'}
                style={{
                    width : '50%',
                    height : undefined,
                    aspectRatio : 1
                }}
            />
        </View>
        <View>
            <Text style={{fontFamily : Fonts.Bold, color : Colors[contextValue?.currentAppTheme!].TEXT, fontSize : moderateScale(16),textAlign : 'center'}}>{t('common:empty_data')}</Text>
        </View>
    </View>
  )
}

export default memo(EmptyListContainer);

const styles = StyleSheet.create({})