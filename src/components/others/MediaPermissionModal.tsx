import React, { useContext, useImperativeHandle, forwardRef, useState, memo, useEffect } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, Linking } from 'react-native';
import { Fonts, Colors, moderateScale } from '@utils/theme';
import { useTranslation } from 'react-i18next';
import { ThemeContext } from '@context/ThemeContext';
import { checkMediaPermissions, requestMediaPermissions } from '@services/permissions';
import { AsyncStorageGetItem } from '@services/async';
import { INTIAL_ASKED_PERMISSION } from '@utils/constants';

export interface MediaPermissionModalRef {
    openModal: () => void;
    closeModal: () => void;
    checkPermissions: () => Promise<boolean>;
    requestPermissions: () => Promise<boolean>;
}

interface MediaPermissionModalProps {
    message: string;
}

const MediaPermissionModal = forwardRef<MediaPermissionModalRef, MediaPermissionModalProps>((props, ref) => {
    const { t } = useTranslation();
    const contextValue = useContext(ThemeContext);
    const styles = createStyles(contextValue?.currentAppTheme!);
    const [visible, setVisible] = useState<boolean>(false);

    useImperativeHandle(ref, () => ({
        openModal: () => setVisible(true),
        closeModal: () => setVisible(false),
        checkPermissions: async () => await checkMediaPermissions(),
        requestPermissions: async () => await requestMediaPermissions()
    }));

    const handleAllowPress = async () => {

        const isFirstTime = await AsyncStorageGetItem(INTIAL_ASKED_PERMISSION);

        console.log("isFirstTime",isFirstTime)

        if (!isFirstTime) {
            setVisible(false);
            await requestMediaPermissions();
            return;
        }

        await Linking.openSettings();

    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={() => setVisible(false)}
        >
            <View style={styles.modalContainer}>
                <View style={styles.boxContainer}>
                    <Text numberOfLines={3} style={styles.titleStyle}>
                        {t('common:media_permissions')}
                    </Text>
                    <Text style={styles.messageStyle}>{props.message}</Text>
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            activeOpacity={0.65}
                            onPress={() => setVisible(false)}
                        >
                            <Text style={styles.buttonTextStyle}>
                                {t('common:cancel')}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={0.65}
                            onPress={() => handleAllowPress()}
                        >
                            <Text style={styles.buttonTextStyle}>
                                {t('common:Next')}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
});

export default memo(MediaPermissionModal);

const createStyles = (theme: 'dark' | 'light') => StyleSheet.create({
    modalContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        paddingHorizontal: moderateScale(20),
    },
    boxContainer: {
        width: '100%',
        padding: moderateScale(20),
        backgroundColor: Colors[theme].BACKGROUND,
        borderRadius: moderateScale(10),
        gap: moderateScale(18),
    },
    messageStyle: {
        fontFamily: Fonts.Medium,
        fontSize: moderateScale(14),
        color: Colors[theme].TEXT,
    },
    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: moderateScale(20),
    },
    buttonTextStyle: {
        fontFamily: Fonts.Bold,
        fontSize: moderateScale(15),
        color: Colors[theme].PRIMARY_COLOR,
    },
    titleStyle: {
        fontSize: moderateScale(20),
        color: Colors[theme].TEXT,
        fontFamily: Fonts.SemiBold,
    },
});
