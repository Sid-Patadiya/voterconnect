import { StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native'
import React, { memo, useContext } from 'react'
import LinearGradient from 'react-native-linear-gradient';
import { ThemeContext } from '@context/ThemeContext';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { useTranslation } from 'react-i18next';
import { UserRoleType } from '@types';

const ProfileLabelContainer = ({ label, containerStyle, textStyle }: { label: UserRoleType, containerStyle?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle>; }) => {

    const contextValue = useContext(ThemeContext);
    const styles = styling(contextValue?.currentAppTheme!);
    const { t } = useTranslation();

    const showUserRole = () => {
        switch (label) {
            case 'SUPERADMIN': return t('common:super_admin');
            case 'ADMIN': return t('common:admin');
            case 'SUPPORTER': return t('common:supporter')
            case 'VOLENTIER': return t('common:volunteer');
            case 'GUEST':
            default: return ''
        }
    }

    return (
        <View style={[styles.labelContainer, containerStyle]}>
            <LinearGradient
                style={{
                    height: '100%',
                    width: '100%',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal : moderateScale(25)
                }}
                colors={['#fb0b3b', '#ec009b', '#da00dd']}
                start={{ x: 1, y: 0 }}
                end={{ x: 0, y: 0 }}>
                <Text style={[styles.labelContainerText, textStyle]}>{showUserRole()}</Text>
            </LinearGradient>
        </View>
    );
};

export default memo(ProfileLabelContainer);

const styling = (theme: 'dark' | 'light') =>
    StyleSheet.create({
        labelContainer: {
            height: moderateScale(30),
            width: undefined,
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
        }
    });
