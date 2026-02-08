import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import React, { memo, useContext } from 'react'
import { Colors } from '@utils/theme';
import {ThemeContext} from '@context/ThemeContext';

const TabViewLazyLoader : React.FC = () => {

  const contextValue = useContext(ThemeContext);

  return (
    <View style={{flex : 1,alignItems:'center',justifyContent:'center',backgroundColor:Colors[contextValue?.currentAppTheme!].BACKGROUND}}>
      <ActivityIndicator color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR} size={'large'} />
    </View>
  )
}

export default memo(TabViewLazyLoader);