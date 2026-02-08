import { Alert, Keyboard, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import BaseLayout from '@components/containers/BaseLayout'
import ScreenModalLoader from '@components/loaders/ScreenModalLoader'
import { Colors, DEVICE_WIDTH, Fonts, moderateScale } from '@utils/theme'
import { updateProfileApi } from '@services/apis/auth';
import { displayErrorMessage, generateImageURL, Logger, triggerToastMessage } from '@services/index';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import ImageCropPicker from 'react-native-image-crop-picker';
import { useTranslation } from 'react-i18next'
import { ThemeContext } from '@context/ThemeContext'
import { useStore } from '@store/store'
import FastImage from 'react-native-fast-image'
import BaseTextInput from '@components/others/BaseTextInput'
import Ionicons from 'react-native-vector-icons/Ionicons';
import BaseButton from '@components/buttons/BaseButton'
import { RootStackScreenProps } from '@utils/navigation'
import { EventRegister } from 'react-native-event-listeners'
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import MediaPermissionModal, { MediaPermissionModalRef } from '@components/others/MediaPermissionModal'
import { check, PERMISSIONS } from 'react-native-permissions'

const AccountEditScreen: React.FC<RootStackScreenProps<'AccountEditScreen'>> = ({ navigation }) => {

    const { t } = useTranslation();
    const contextValue = useContext(ThemeContext);
    const store = useStore();
    const styles = styling(contextValue?.currentAppTheme!);

    const [loading, setLoading] = useState<boolean>(false);
    const [profileImage, setProfileImage] = useState<any>(null);
    const [name, setName] = useState<string>('');
    const [isChanged, setIsChanged] = useState<boolean>(false);

    const permissionRef = useRef<MediaPermissionModalRef>(null);

    const storeDetails = store.storeDetails!;

    useEffect(() => {
        if (store.userDetails) {
            setProfileImage({
                name: '',
                type: '',
                uri: generateImageURL(store.userDetails.profile)
            })

            setName(store.userDetails.name!);
        }
    }, [store.userDetails])

    const handleImageUpload = async () => {
        try {
            const permissionResult = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);

            if (!permissionResult) {
                permissionRef.current?.openModal();
                return;
            } else {
                permissionRef.current?.closeModal();
            }

            const result = await ImageCropPicker.openPicker({
                multiple: false,
                cropping: false,
                mediaType: 'photo',
                compressImageQuality: 0.65,
                avoidEmptySpaceAroundImage: true,
            })

            if (!result) {
                throw 'Image upload cancelled!';
            }

            setIsChanged(true);
            setProfileImage({
                name: `${result.path.split('/').pop()}`,
                type: `${result.mime}`,
                uri: `${result.path}`
            });

        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdateProfileImage = async () => {

        async function doUploadImage() {
            try {
                const BODY = new FormData();
                BODY.append('name', name);

                if (profileImage?.type) {
                    BODY.append('profile', profileImage);
                }

                console.log("BODY", BODY)
                setLoading(true);
                const result = (await updateProfileApi(BODY)).data;
                if (result && store.userDetails) {
                    storeDetails && storeDetails({
                        ...(store.userDetails),
                        ...result
                    })
                }
                setLoading(false);
                EventRegister.emit('FETCH_JERROD_DETAILS', null);
                triggerToastMessage({
                    message: t('messages:profile_update_success'),
                    type: 'success'
                })
                navigation.goBack();
            } catch (err) {
                setLoading(false);
                displayErrorMessage(err);
            }
        }

        Alert.alert(t('common:update_profile_image'), t('common:update_profile_image_warn'), [
            {
                text: t('common:cancel'),
                onPress: () => null
            },
            {
                text: t('common:update'),
                onPress: () => doUploadImage(),
            },
        ]);

    }

    return (
        <BaseLayout>

            <ScreenModalLoader isVisiable={loading} />

            <MediaPermissionModal
                ref={permissionRef}
                message={t('messages:profile_image_upload')}
            />

            <View style={{ flex: 1 }}>
                <KeyboardAwareScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    showsVerticalScrollIndicator={false}
                    overScrollMode={'never'}
                    keyboardShouldPersistTaps={'never'}
                    keyboardDismissMode={'interactive'}
                    bounces={false}
                    bouncesZoom={false}
                    alwaysBounceVertical={false}
                    pinchGestureEnabled={false}
                    scrollEventThrottle={16}
                    bottomOffset={25}
                >
                    <View style={{ flex: 1, gap: moderateScale(20), padding: moderateScale(20), paddingBottom: 0 }}>
                        <View style={styles.imageContainer}>
                            <FastImage
                                key={profileImage?.uri}
                                source={{
                                    uri: profileImage?.uri,
                                    priority: FastImage.priority.high
                                }}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                }}
                            />
                            <TouchableOpacity
                                style={styles.imageLayer}
                                activeOpacity={0.8}
                                onPress={() => handleImageUpload()}
                            >
                                <MaterialIcons
                                    name="camera-alt"
                                    size={moderateScale(50)}
                                    color={Colors.dark.WHITE}
                                />
                            </TouchableOpacity>
                        </View>

                        <BaseTextInput
                            value={name}
                            placeholder={t('placeholders:enter_name')}
                            externelStyle={styles.textInputContainerStyle}
                            onChangeText={(e) => {
                                setIsChanged(true);
                                setName(e);
                            }}
                            onSubmitEditing={() => Keyboard.dismiss()}
                            blurOnSubmit={false}
                            keyboardType={'default'}
                            icon={() => {
                                return (
                                    <Ionicons
                                        name="person-outline"
                                        size={moderateScale(22)}
                                        color={Colors[contextValue?.currentAppTheme!].TEXT}
                                    />
                                );
                            }}
                        />

                        <BaseButton
                            disabled={!isChanged}
                            label={t('common:update_profile_image')}
                            style={{
                                ...styles.textInputContainerStyle,
                                backgroundColor: Colors.light.PRIMARY_COLOR,
                                borderRadius: moderateScale(5),
                                marginVertical: moderateScale(18),
                                opacity: isChanged ? 1 : 0.6
                            }}
                            externalLabelStyle={{ color: Colors.dark.WHITE }}
                            onPress={() => handleUpdateProfileImage()}
                        />
                    </View>
                </KeyboardAwareScrollView>
            </View>
        </BaseLayout>
    )
}

export default AccountEditScreen

const styling = (theme: 'dark' | 'light') =>
    StyleSheet.create({
        imageContainer: {
            width: DEVICE_WIDTH * 0.5,
            height: undefined,
            aspectRatio: 1,
            borderRadius: moderateScale(DEVICE_WIDTH * 0.5),
            backgroundColor: Colors['dark'].GREY,
            borderWidth: 1,
            borderColor: Colors[theme].BORDER,
            overflow: 'hidden',
            alignSelf: 'center'
        },
        labelContainer: {
            height: moderateScale(30),
            width: moderateScale(170),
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
        },
        nameLabelStyle: {
            fontFamily: Fonts.Medium,
            fontSize: moderateScale(15),
            color: Colors[theme].TEXT,
            maxWidth: '70%',
            textAlign: 'center',
            textTransform: 'capitalize'
        },
        faviconContainer: {
            position: 'absolute',
            bottom: moderateScale(20),
            right: moderateScale(20),
            height: moderateScale(65),
            width: moderateScale(65),
            borderRadius: moderateScale(50),
            backgroundColor: Colors[theme].SECONDARY_COLOR,
            borderWidth: moderateScale(2),
            borderColor: Colors[theme].BORDER,
            alignItems: 'center',
            justifyContent: 'center',
        },
        buttonContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            width: moderateScale(40),
            height: moderateScale(40),
            aspectRatio: 1,
            borderRadius: moderateScale(50),
            backgroundColor: Colors[theme].WHITE,
            borderWidth: moderateScale(2),
            borderColor: Colors[theme].TEXT,
            position: 'absolute',
            top: 0,
            right: 0,
        },
        imageLayer: {
            position: 'absolute',
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.42)',
            alignItems: 'center',
            justifyContent: 'center'
        },
        textInputContainerStyle: {
            width: '100%',
            alignSelf: 'center',
            marginVertical: moderateScale(15),
        },
    });