import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Pressable,
  TextInput,
  Keyboard,
} from 'react-native';
import React, { useContext, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { RootStackScreenProps } from '@utils/navigation';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, DEVICE_HEIGHT, Fonts, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';
import { PAYMENTMETHOD_DATA1 } from '@mock/data';
import { useTranslation } from 'react-i18next';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import BaseButton from '@components/buttons/BaseButton';
import BaseTextInput from '@components/others/BaseTextInput';
import ImageCropPicker from 'react-native-image-crop-picker';
import {
  createNewPaymentOptionApi,
  updatePaymentOptionApi
} from '@services/apis'
import { generateImageURL, Logger } from '@services/index';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import MediaPermissionModal, { MediaPermissionModalRef } from '@components/others/MediaPermissionModal';
import { check, PERMISSIONS } from 'react-native-permissions';

const ROUTE_NAME = 'AddPaymentMethodScreen';

const AddPaymentMethodScreen: React.FC<
  RootStackScreenProps<'AddPaymentMethodScreen'>
> = ({ route, navigation }) => {

  const paymentDetails = route.params.data;

  const { t } = useTranslation();
  const theme = useContext(ThemeContext);
  const currentTheme = theme?.currentAppTheme!;
  const styles = styling(currentTheme);

  const inputRef = useRef<TextInput>(null);
  const permissionRef = useRef<MediaPermissionModalRef>(null);

  const [lightImage, setLightImage] = useState<any>(null);
  const [darkImage, setDarkImage] = useState<any>(null);
  const [paymentOptions, setPaymentOptions] = useState<any[]>([]);
  const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');
  const [details, setDetails] = useState<any>({
    name: '',
    url: ''
  })

  console.log("paymentDetails", paymentDetails)

  useEffect(() => {
    if (paymentDetails) {
      setDetails((prev: any) => ({
        ...prev,
        name: paymentDetails?.name,
        url: paymentDetails?.link,
      }));

      if (paymentDetails?.darkThumbnail) {
        setDarkImage({
          uri: generateImageURL(paymentDetails?.darkThumbnail),
          type: ''
        })
      }

      if (paymentDetails?.lightThumbnail) {
        setLightImage({
          uri: generateImageURL(paymentDetails?.lightThumbnail),
          type: ''
        })
      }
    }
  }, [paymentDetails]);

  const handleImageUpload = async () => {
    try {
      const permissionResult = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);

      if (!permissionResult) {
        permissionRef.current?.openModal();
        return;
      } else {
        permissionRef.current?.closeModal();
      }

      const response = await ImageCropPicker.openPicker({
        multiple: false,
        cropping: false,
        mediaType: 'photo',
        compressImageQuality: 0.65,
        avoidEmptySpaceAroundImage: true,
      });

      if (response === null || !response) {
        throw 'Image upload failed!';
      }
      setLightImage({
        uri: `${response.path}`,
        name: `${response.path.split('/').pop()}`,
        type: `${response.mime}`,
      });
    } catch (err) {
      console.log('err', err);
    }
  };

  const handleDarkImageUpload = async () => {
    try {

      const permissionResult = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);

      if (!permissionResult) {
        permissionRef.current?.openModal();
        return;
      } else {
        permissionRef.current?.closeModal();
      }

      const response = await ImageCropPicker.openPicker({
        multiple: false,
        cropping: false,
        mediaType: 'photo',
        compressImageQuality: 0.65,
        avoidEmptySpaceAroundImage: true,
      });

      if (response === null || !response) {
        throw 'Image upload failed!';
      }
      setDarkImage({
        uri: `${response.path}`,
        name: `${response.path.split('/').pop()}`,
        type: `${response.mime}`,
      });
    } catch (err) {
      console.log('err', err);
    }
  };

  const isButtonEnabled = useMemo(() => {
    return lightImage !== null && darkImage !== null && details.name.length !== 0 && details.url.length !== 0;
  }, [details, lightImage, darkImage]);

  const handleUpdatePayment = async () => {
    try {
      const body = new FormData();

      body.append('name', details.name);
      body.append('link', details.url);

      if (darkImage?.type) {
        body.append('darkThumbnail', darkImage);
      }

      if (lightImage?.type) {
        body.append('lightThumbnail', lightImage);
      }

      setScreenStatus('screen-loading');
      (await updatePaymentOptionApi(paymentDetails?.id, body)).data;
      setScreenStatus('success');
      navigation.goBack();
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
    }
  }

  const handleAddPayment = async () => {
    try {


      setScreenStatus('screen-loading');

      const body = new FormData();

      body.append('name', details.name);
      body.append('link', details.url);
      body.append('darkThumbnail', darkImage);
      body.append('lightThumbnail', lightImage);

      (await createNewPaymentOptionApi(body)).data;
      setScreenStatus('success');
      navigation.goBack();
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
    }
  }

  return (
    <BaseLayout>
      <ScrollView
        overScrollMode={'never'}
        bounces={false}
        contentContainerStyle={{ flexGrow: 1, padding: moderateScale(15) }}>
        <View
          style={{
            height: DEVICE_HEIGHT * 0.75,
            gap: moderateScale(25)
          }}>
          <View style={{ gap: moderateScale(12) }}>
            <Text
              style={[
                styles.textLabelStyles,
                {
                  color: Colors[currentTheme].TEXT,
                },
              ]}>
              {t('common:payment_logo')}
            </Text>
            <View style={styles.imageContainer}>
              <Pressable
                onPress={() => handleImageUpload()}
                style={styles.imageInnerContainer}>
                {lightImage ? (
                  <>
                    <Image
                      source={{ uri: lightImage.uri }}
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: moderateScale(8),
                      }}
                    />
                    <View style={styles.imageCover}>
                      <Entypo
                        name="camera"
                        size={moderateScale(30)}
                        color={Colors[currentTheme].GREY}
                      />
                    </View>
                  </>
                ) : (
                  <>
                    <Entypo
                      name="camera"
                      size={moderateScale(26)}
                      color={Colors[currentTheme].GREY}
                    />
                    <Text style={styles.labelStyle}>
                      {t('common:upload_light_mode_logo')}
                    </Text>
                  </>
                )}
              </Pressable>
              <Pressable
                onPress={() => handleDarkImageUpload()}
                style={styles.imageInnerContainer}>
                {darkImage ? (
                  <>
                    <Image
                      source={{ uri: darkImage.uri }}
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: moderateScale(8),
                      }}
                    />
                    <View style={styles.imageCover}>
                      <Entypo
                        name="camera"
                        size={moderateScale(30)}
                        color={Colors[currentTheme].GREY}
                      />
                    </View>
                  </>
                ) : (
                  <>
                    <Entypo
                      name="camera"
                      size={moderateScale(26)}
                      color={Colors[currentTheme].GREY}
                    />
                    <Text style={styles.labelStyle}>
                      {t('common:upload_dark_mode_logo')}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </View>
          <View>
            <BaseTextInput
              value={details.name}
              onChangeText={(e) => setDetails((prev: any) => ({ ...prev, name: e }))}
              placeholder={t(`placeholders:payment_name`)}
              icon={() => {
                return (
                  <MaterialIcons
                    name="web"
                    size={moderateScale(22)}
                    color={Colors[currentTheme].TEXT}
                  />
                );
              }}
              style={{ borderWidth: moderateScale(1), borderRadius: moderateScale(5) }}
              onSubmitEditing={() => inputRef.current?.focus()}
              blurOnSubmit={false}
              returnKeyType='next'
            />
          </View>
          <View>
            <BaseTextInput
              inputRef={inputRef}
              value={details.url}
              onChangeText={(e) => setDetails((prev: any) => ({ ...prev, url: e }))}
              placeholder={t(`placeholders:payment_url`)}
              keyboardType={'url'}
              autoCapitalize={'none'}
              style={{ borderWidth: moderateScale(1), borderRadius: moderateScale(5) }}
              icon={() => {
                return (
                  <MaterialCommunityIcons
                    name="web"
                    size={moderateScale(22)}
                    color={Colors[currentTheme].TEXT}
                  />
                );
              }}
              blurOnSubmit={true}
              onSubmitEditing={() => Keyboard.dismiss()}
              returnKeyType='done'
            />
          </View>

        </View>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <BaseButton
            label={!paymentDetails ? t('common:add_payment') : t('common:update_payment')}
            style={{ backgroundColor: Colors[currentTheme].SECONDARY_COLOR, opacity: isButtonEnabled ? 1 : 0.6 }}
            externalLabelStyle={{ color: Colors.dark.WHITE }}
            disabled={!isButtonEnabled}
            onPress={() => {
              (paymentDetails) ? handleUpdatePayment() : handleAddPayment();
            }}
          />
        </View>
      </ScrollView>

      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <MediaPermissionModal
        ref={permissionRef}
        message={t('messages:payment_image_upload')}
      />

    </BaseLayout>
  );
};

export default AddPaymentMethodScreen;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    textLabelStyles: {
      fontSize: moderateScale(17),
      fontFamily: Fonts.Medium,
    },
    imageContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
    imageInnerContainer: {
      flex: 0.47,
      borderWidth: moderateScale(1),
      borderRadius: moderateScale(8),
      borderColor: Colors[theme].BORDER,
      backgroundColor: Colors[theme].BACKGROUND,
      height: moderateScale(120),
      alignItems: 'center',
      justifyContent: 'center',
      gap: moderateScale(15),
    },
    labelStyle: {
      textAlign: 'center',
      fontSize: moderateScale(13),
      fontFamily: Fonts.Medium,
      paddingHorizontal: moderateScale(5),
      color: Colors[theme].TEXT,
      width: '80%'
    },
    imageCover: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute'
    }
  }
  );