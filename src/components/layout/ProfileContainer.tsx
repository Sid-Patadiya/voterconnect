import { StyleSheet, View } from 'react-native'
import React, { memo, useContext } from 'react'
import FastImage from 'react-native-fast-image';
import { generateImageURL } from '@services/index';
import { Colors, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';

const ProfileContainer: React.FC<{ JRDSDetails: any; }> = (props) => {

    const contextValue = useContext(ThemeContext);
    const { JRDSDetails } = props;
    const styles = styling(contextValue?.currentAppTheme!);

    return (
        <View style={styles.profileContainer}>
            <>
                <View style={styles.profileInnerContainer}>
                    <FastImage
                        source={{
                            uri: generateImageURL(JRDSDetails?.background!),
                            priority: FastImage.priority.high
                        }}
                        style={{
                            width: '100%',
                            height: '100%',
                        }}
                        resizeMode={'cover'}
                    />
                </View>
                <View style={styles.profileImageContainer}>
                    <FastImage
                        source={{
                            uri: generateImageURL(JRDSDetails?.profile!),
                            priority: FastImage.priority.high
                        }}
                        style={{
                            width: '100%',
                            height: '100%',
                        }}
                        resizeMode={'cover'}
                    />
                </View>
            </>
        </View>
    );
};

export default memo(ProfileContainer);

const styling = (theme: 'light' | 'dark') =>
    StyleSheet.create({
        profileContainer: {
            height: moderateScale(245),
        },
        profileInnerContainer: {
            height: moderateScale(180),
            backgroundColor: Colors[theme].BORDER,
        },
        profileImageContainer: {
            width: moderateScale(138),
            height: moderateScale(138),
            borderRadius: moderateScale(70),
            overflow: 'hidden',
            borderWidth: moderateScale(1.5),
            borderColor: Colors[theme].TEXT_REVERSE,
            position: 'absolute',
            bottom: 0,
            alignSelf: 'center',
            backgroundColor: Colors[theme].BORDER,
        }
    });