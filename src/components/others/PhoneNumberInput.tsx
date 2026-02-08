import { StyleSheet, View, StyleProp, ViewStyle, Text, Platform } from 'react-native'
import React, { memo, useState, useContext } from 'react';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaskInput , { MaskInputProps } from 'react-native-mask-input';

const MAST_INPUT_MASK = [
    `(`,
    /[0-9]/,
    /\d/,
    /\d/,
    ')',
    ' ',
    /[0-9]/,
    /\d/,
    /\d/,
    '-',
    /\d/,
    /\d/,
    /\d/,
    /\d/,
  ];

interface BaseTextInputProps extends MaskInputProps {
    inputRef?: any;
    externelStyle?: StyleProp<ViewStyle>
}

const PhoneNumberInput: React.FC<BaseTextInputProps> = (props: BaseTextInputProps) => {

    const [isFocused, setIsFocused] = useState<boolean>(false);
    const contextValue = useContext(ThemeContext);

    const styles = styling(contextValue?.currentAppTheme!)

    return (
        <View style={[styles.container, { borderWidth: isFocused ? moderateScale(1.3) : moderateScale(0.8), borderColor: isFocused ? Colors['dark'].SECONDARY_COLOR : Colors['light'].GREY }, props.externelStyle]}>
            <View style={styles.iconContainer}>
                <Ionicons
                    name="call-outline"
                    size={moderateScale(22)}
                    color={Colors[contextValue?.currentAppTheme!].TEXT}
                />
            </View>
            <View style={{ flex: 0.87, flexDirection: 'row' }}>
                {
                    (props?.value?.length! > 0) && (
                        <View style={{ alignItems: 'center', justifyContent: 'center', height: '100%', marginRight: moderateScale(2) }}>
                            <Text numberOfLines={1} style={[styles.containerTextStyle, { bottom: Platform.select({
                                ios: -0.5,
                                android: 1.8,
                                default : 0
                            }) }]}>+1</Text>
                        </View>
                    )
                }
                <MaskInput
                    {...props}
                    ref={props.inputRef}
                    placeholderTextColor={Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR}
                    autoCorrect={false}
                    blurOnSubmit={false}
                    maxLength={14}
                    keyboardType={'number-pad'}
                    mask={MAST_INPUT_MASK}
                    numberOfLines={1}
                    cursorColor={Colors.light.PRIMARY_COLOR}
                    style={[styles.containerTextStyle, { flex: 1 }]}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                />
            </View>
        </View>
    )
}

export default memo(PhoneNumberInput);

const styling = (theme: 'dark' | 'light') => StyleSheet.create({
    container: {
        backgroundColor: Colors[theme!].BACKGROUND,
        flexDirection: 'row',
        alignItems: 'stretch',
        height: moderateScale(50),
        borderRadius: moderateScale(5),
        elevation: 5,
        shadowColor: Colors[theme!].TEXT,
        overflow: 'hidden'
    },
    containerTextStyle: {
        fontFamily: Fonts.Regular,
        fontSize: moderateScale(15),
        color: Colors[theme!].TEXT
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 0.13,
    }
})