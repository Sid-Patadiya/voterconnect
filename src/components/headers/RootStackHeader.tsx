import { StyleSheet, Text, View } from 'react-native';
import React, { useContext, useMemo } from 'react';
import { NativeStackHeaderProps } from '@react-navigation/native-stack';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const RootStackHeader: React.FC<NativeStackHeaderProps> = props => {

  const insets = useSafeAreaInsets();
  const theme = useContext(ThemeContext);
  const styles = styling(theme?.currentAppTheme!);
  const LABEL = useMemo(() => props?.options?.headerTitle?.toString() || '', [props]);
  const HEADER_RIGHT = useMemo(() => props?.options?.headerRight! && props?.options?.headerRight(), [props]);

  return (
    <View style={{ height: moderateScale(58 + insets.top) }}>
      <View style={{ height: insets.top, backgroundColor: Colors.dark.PRIMARY_COLOR }} />
      <View style={[styles.container]}>
        <View
          style={{
            flex: 0.15,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <BaseTouchableButton
            onPress={() => props.navigation.goBack()}
          >
            <Ionicons
              name="arrow-back-outline"
              size={moderateScale(23)}
              color={Colors[theme?.currentAppTheme!].TEXT}
            />
          </BaseTouchableButton>
        </View>
        <View
          style={{
            flex: 0.85,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row'
          }}>
          <Text style={styles.labelStyle}>{LABEL}</Text>

          {HEADER_RIGHT}
        </View>
      </View>
    </View>
  );
};

export default RootStackHeader;

const styling = (theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    backgroundColor: Colors[theme].BACKGROUND,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderBottomWidth: 0.9,
    borderColor: Colors[theme].BORDER,
    zIndex: 5000,
    height : moderateScale(58),
    flex : 1
  },
  labelStyle: {
    fontFamily: Fonts.SemiBold,
    fontSize: moderateScale(18),
    color: Colors[theme].TEXT,
    left: moderateScale(-28)
  }
});
