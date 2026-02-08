import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Alert,
  Keyboard,
} from 'react-native';
import React, {
  createRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, DEVICE_WIDTH, Fonts, moderateScale } from '@utils/theme';
import FastImage from 'react-native-fast-image';
import { RootStackScreenProps } from '@utils/navigation';
import { ThemeContext } from '@context/ThemeContext';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { useTranslation } from 'react-i18next';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BaseLabelTextinput from '@components/others/BaseLabelTextinput';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import { triggerToastMessage, Logger, generateImageURL, displayErrorMessage } from '@services/index';
import { updateNewsApi, createNewsApi } from '@services/apis';
import { ImageResponseType, NewsItemType } from '@types';
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { EventRegister } from 'react-native-event-listeners';
import ImageCropPicker from 'react-native-image-crop-picker';
import MediaPermissionModal, { MediaPermissionModalRef } from '@components/others/MediaPermissionModal';
import { check, PERMISSIONS } from 'react-native-permissions';

const ROUTE_NAME = 'NewsEditScreen';

const NewsEditScreen: React.FC<RootStackScreenProps<'NewsEditScreen'>> = ({
  navigation,
  route,
}) => {
  const NewDetailsItem = route.params.NewDetailsItem;

  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();
  const styles = styling(contextValue?.currentAppTheme!);
  const inputRefList = new Array(2).fill('_').map(_ => createRef<TextInput>());
  const scrollViewRef = useRef<ScrollView>(null);
  const permissionRef = useRef<MediaPermissionModalRef>(null);

  const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');
  const [image, setImage] = useState<ImageResponseType | null>(null);
  const [details, setDetails] = useState<NewsItemType>({
    id: 0,
    thumbnail: '',
    name: '',
    quick_description: '',
    description: '',
    link:''
  });

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => {
        return (
          <BaseTouchableButton
            onPress={handleNewsEdit}
            style={styles.headerLabelContainerStyle}>
            <Text style={styles.headerLabelStyle}>{t('common:post')}</Text>
          </BaseTouchableButton>
        );
      },
    });
  }, [navigation, details, image, NewDetailsItem]);

  useEffect(() => {
    NewDetailsItem !== null &&
      setDetails(prev => ({
        ...prev,
        id: NewDetailsItem.id,
        thumbnail: NewDetailsItem?.thumbnail,
        name: NewDetailsItem?.name,
        quick_description: NewDetailsItem?.quick_description,
        description: NewDetailsItem?.description,
        link: NewDetailsItem?.link
      }));
  }, [NewDetailsItem]);

  const handleAddNews = async (e: NewsItemType) => {
    try {
      setScreenStatus('screen-loading');

      const BODY = new FormData();

      BODY.append('name', e.name);
      BODY.append('description', e?.description);
      BODY.append('quick_description', e?.quick_description);
      BODY.append('link',e?.link)

      if (image !== null) {
        BODY.append('thumbnail', image);
      }

      const result = (await createNewsApi(BODY)).data;
      EventRegister.emitEvent('fetchNewsDetails');

      console.log("result", result);
      navigation.goBack();

      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-handleAddNews`, JSON.stringify(error), true);
    }
  };

  const handleNewsUpdate = async (e: NewsItemType, uploadImage: ImageResponseType | null = null) => {
    try {
      setScreenStatus('screen-loading');

      const BODY = new FormData();

      BODY.append('name', e?.name);
      BODY.append('description', e?.description);
      BODY.append('quick_description', e?.quick_description);
      BODY.append('link',e?.link)

      console.log("image:[image]", uploadImage);

      if (uploadImage !== null) {
        BODY.append('thumbnail', uploadImage);
      }

      // const BODY = {
      //   name: e?.name,
      //   description: e?.description,
      //   quick_description: e?.quick_description,
      // }

      // console.log(BODY)
      const result = (await updateNewsApi(e?.id!, BODY)).data;
      EventRegister.emitEvent('fetchNewsDetails')
      console.log(result)

      navigation.pop(2);

      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      displayErrorMessage(error)
      Logger(`${ROUTE_NAME}-handleNewsUpdate`, JSON.stringify(error), true);
    }
  };

  const handleImageUpload = async () => {
    try {
      // const response = await handleImagePicker('gallery');
      const permissionResult = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);


      console.log('permissionResult=======',permissionResult);
      
    
      if(!permissionResult){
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
      })

      if (response === null || !response) {
        throw 'Image upload failed!';
      }

      setDetails(prev => ({ ...prev, thumbnail: `${response.path}` }));
      setImage({
        uri: `${response.path}`,
        name: `${response.path.split('/').pop()}`,
        type: `${response.mime}`
      });
    } catch (err) {
      Logger(ROUTE_NAME, err, true);
    }
  };

  const handleNewsEdit = useCallback(() => {

    Keyboard.dismiss();

    if (image == null && NewDetailsItem === null) {
      triggerToastMessage({
        message: t('messages:news_image'),
        type: 'warning',
      });
      return;
    }

    if (details.name.trim().length === 0) {
      triggerToastMessage({
        message: t('messages:news_title'),
        type: 'warning',
      });
      return;
    }

    if (details.quick_description!.trim().length === 0) {
      triggerToastMessage({
        message: t('messages:news_quick_description'),
        type: 'warning',
      });
      return;
    }

    if (details.description.trim().length === 0) {
      triggerToastMessage({
        message: t('messages:news_description'),
        type: 'warning',
      });
      return;
    }

    (NewDetailsItem === null) ? handleAddNews(details) : handleNewsUpdate(details, image);
  }, [details, image, NewDetailsItem]);

  const handleOnChangeText = useCallback(
    (key: 'name' | 'quick_description' | 'description' | 'link', value: string) => {
      details[key] = value;
      setDetails({ ...details });
    },
    [details],
  );

  // console.log("image:",image);

  return (
    <BaseLayout>
      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <MediaPermissionModal
        ref={permissionRef}
        message={t('messages:news_image_upload')}
      />

      <View style={{ flex: 1 }}>
        <KeyboardAwareScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={true}
          indicatorStyle={contextValue?.currentAppTheme === 'dark' ? 'white' : 'black'}
          overScrollMode={'never'}
          keyboardShouldPersistTaps={'never'}
          disableScrollOnKeyboardHide
          keyboardDismissMode={'on-drag'}
          bounces={false}
          bouncesZoom={false}
          alwaysBounceVertical={false}
          pinchGestureEnabled={false}
          scrollEventThrottle={16}
          bottomOffset={25}
          ref={scrollViewRef}
        >
          <View style={styles.imageContainer}>
            <FastImage
              source={{
                uri: generateImageURL(`${details.thumbnail}`),
                priority: FastImage.priority.high
              }}
              style={{
                width: '100%',
                height: '100%',
              }}
              resizeMode={'cover'}
            />
            <BaseTouchableButton
              activeOpacity={0.95}
              style={styles.imageCoverContainer}
              onPress={() => handleImageUpload()}>
              <Ionicons
                name="camera-reverse"
                size={moderateScale(80)}
                color={Colors[contextValue?.currentAppTheme!].TEXT_REVERSE}
              />
            </BaseTouchableButton>
          </View>

          <View style={styles.titleContainer}>
            <BaseLabelTextinput
              label={t('Title')}
              value={details.name}
              numberOfLines={2}
              keyboardType={'default'}
              returnKeyType={'next'}
              blurOnSubmit={false}
              placeholder={t('placeholders:enter_news_title')}
              style={{ fontSize: moderateScale(18), fontFamily: Fonts.SemiBold }}
              onChangeText={e => handleOnChangeText('name', e)}
              onSubmitEditing={() => inputRefList[0].current?.focus()}
            />
          </View>

          <View style={{ flexDirection: 'row' }}>
            <View
              style={[styles.deviderStyle, { width: '77%', borderStyle: 'solid' }]}
            />
            <View
              style={[styles.deviderStyle, { width: '23%', borderStyle: 'dotted' }]}
            />
          </View>

          <View style={styles.titleContainer}>
            <BaseLabelTextinput
              inputRef={inputRefList[0]}
              label={t('Quick Description')}
              value={details.quick_description}
              numberOfLines={5}
              keyboardType={'default'}
              returnKeyType={'next'}
              blurOnSubmit={false}
              placeholder={t('placeholders:enter_quick_des')}
              style={{ fontSize: moderateScale(16), fontFamily: Fonts.Medium }}
              onChangeText={e => handleOnChangeText('quick_description', e)}
              onSubmitEditing={() => inputRefList[1].current?.focus()}
            />
          </View>

          <View style={styles.titleContainer}>
            <BaseLabelTextinput
              inputRef={inputRefList[1]}
              label={t('Description')}
              value={details.description}
              numberOfLines={15}
              keyboardType={'default'}
              returnKeyType={'done'}
              placeholder={t('placeholders:enter_description')}
              style={{ fontSize: moderateScale(16), fontFamily: Fonts.Medium }}
              onChangeText={e => handleOnChangeText('description', e)}
              onSubmitEditing={() => {
                Keyboard.dismiss();
                scrollViewRef.current?.scrollTo({
                  animated: true,
                  x: 0
                });
              }}
            />
          </View>
          <View style={styles.titleContainer}>
            <BaseLabelTextinput
              inputRef={inputRefList[2]}
              label={t('Reference Link')}
              value={details.link}
              numberOfLines={5}
              keyboardType={'default'}
              returnKeyType={'next'}
              blurOnSubmit={false}
              placeholder={t('placeholders:enter_reference_link')}
              style={{ fontSize: moderateScale(16), fontFamily: Fonts.Medium }}
              onChangeText={e => handleOnChangeText('link', e)}
              onSubmitEditing={() => inputRefList[1].current?.focus()}
            />
          </View>
        </KeyboardAwareScrollView>
      </View>
    </BaseLayout>
  );
};

export default NewsEditScreen;

const styling = (theme: 'light' | 'dark') =>
  StyleSheet.create({
    imageContainer: {
      width: '100%',
      height: moderateScale(240),
      backgroundColor: Colors[theme].BORDER,
    },
    imageCoverContainer: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
      backgroundColor: 'rgba(255,255,255,0.55)',
    },
    titleContainer: {
      width: DEVICE_WIDTH * 0.9,
      alignSelf: 'center',
      marginVertical: moderateScale(15),
    },
    titleTextStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(17),
      color: Colors[theme].TEXT,
      textAlign: 'left',
    },
    descriptionTextStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(14.5),
      color: Colors[theme].TEXT,
      textAlign: 'left',
    },
    deviderStyle: {
      borderTopWidth: StyleSheet.hairlineWidth + 5,
      borderColor: Colors[theme].PRIMARY_LIGHT_COLOR,
    },
    headerLabelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(16.5),
      color: Colors[theme].PRIMARY_COLOR,
    },
    headerLabelContainerStyle: {
      position: 'absolute',
      right: moderateScale(12),
      paddingHorizontal: moderateScale(10),
      paddingVertical: moderateScale(3),
    },
  });
