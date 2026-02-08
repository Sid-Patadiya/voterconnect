import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import React, {
  useContext,
  useCallback,
  useRef,
  useState,
  useEffect,
  useMemo,
  memo,
} from 'react';
import {
  Colors,
  DEVICE_HEIGHT,
  DEVICE_WIDTH,
  Fonts,
  moderateScale,
} from '@utils/theme';
import { FlatList } from 'react-native-gesture-handler';
import FastImage from 'react-native-fast-image';
import { ThemeContext } from '@context/ThemeContext';
import { useTranslation } from 'react-i18next';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { Logger, displayErrorMessage, generateImageURL } from '@services/index';
import { ImageResponseType } from '@types';
import EmptyListContainer from '@components/containers/EmptyListContainer';
import {
  fetchUploadedImagesApi,
  uploadImageOnDB,
} from '@services/apis/endorsment';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';
import { useStore } from '@store/store';
import ImageCropPicker from 'react-native-image-crop-picker';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import MediaPermissionModal, { MediaPermissionModalRef } from '@components/others/MediaPermissionModal';
import { check, PERMISSIONS } from 'react-native-permissions';

const ROUTE_NAME = 'SheetImagePickerComponent';
const IMAGE_BOX_WIDTH = Math.floor((DEVICE_WIDTH - 12) / 3);

interface SheetImagePickerComponentProps {
  onClickClose?: () => void;
  onChooseImage?: (e: string) => void;
}

const SheetImagePickerComponent: React.FC<SheetImagePickerComponentProps> = ({
  onClickClose,
  onChooseImage,
}) => {
  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();
  const store = useStore();
  const styles = styling(contextValue?.currentAppTheme!);
  const userDetails = store.userDetails;

  const listRef = useRef<FlatList>(null);
  const permissionRef = useRef<MediaPermissionModalRef>(null);

  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');

  const [images, setImages] = useState<ImageResponseType[]>([
    {
      name: 'None',
      uri: 'null',
      type: '',
      isUrl: true,
    },
  ]);

  useEffect(() => {
    (async () => {
      try {
        setScreenStatus('loading');
        const result = (await fetchUploadedImagesApi()).data;

        const FINAL_IMAGES_ARR = result.map((ele: any) => ({
          ...ele,
          name: ele?.thumbnail,
          uri: ele?.thumbnail,
          type: 'image',
          isUrl: true,
        }));

        setImages(prev => [...prev, ...FINAL_IMAGES_ARR]);

        setScreenStatus('success');
      } catch (err) {
        setScreenStatus('error');
        Logger(ROUTE_NAME, JSON.stringify(err), true);
        displayErrorMessage(err);
      }
    })();
  }, []);

  const handleImageUploadOnDB = async (imageObj: ImageResponseType) => {
    try {
      console.log(imageObj);

      setScreenStatus('screen-loading')
      const BODY = new FormData();
      BODY.append('thumbnail', imageObj);

      console.log('RERERER', BODY);
      const response = (await uploadImageOnDB(BODY)).data;

      images.push({
        ...response,
        name: response?.thumbnail,
        uri: response?.thumbnail,
        type: 'image',
        isUrl: true,
      });
      setImages([...images]);
      setScreenStatus('nothing')
      listRef.current?.scrollToEnd();
    } catch (error) {
      setScreenStatus('nothing')
      console.log("Error", JSON.stringify(error));
      Logger(ROUTE_NAME, error, true);
      displayErrorMessage(error);
    }
  };

  const handleImageUpload = useCallback(async () => {
    try {

      const permissionResult = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);

      if (!permissionResult) {
        permissionRef.current?.openModal();
        return;
      } else {
        permissionRef.current?.closeModal();
      }

      const result = await ImageCropPicker.openPicker({
        cropping: false,
        multiple: false,
        mediaType: 'photo',
        avoidEmptySpaceAroundImage: true,
        compressImageQuality: 0.65
      })

      if (!result) {
        throw 'Image upload failed!';
      }

      const imageObj = {
        uri: `${result.path}`,
        name: `${result.path.split('/').pop()}`,
        type: `${result.mime}`,
      };

      await handleImageUploadOnDB(imageObj);
    } catch (error) {
      Logger('SheetImagePickerComponent', error, true);
    }
  }, [images]);

  const ImagePickerComponent = useCallback(({
    index,
    item,
  }: {
    index: number;
    item: ImageResponseType;
  }) => {
    if (index === 0 || item.name === 'None') {
      return (
        <View style={[styles.imagePickContainer]}>
          <TouchableOpacity
            onPress={() => onChooseImage!(item.uri)}
            activeOpacity={0.95}
            style={[
              styles.listImageBox,
              {
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 0.8,
                borderColor: Colors.dark.GREY,
              },
            ]}>
            <Text
              style={{
                fontFamily: Fonts.Bold,
                fontSize: moderateScale(16),
                color: Colors[contextValue?.currentAppTheme!].TEXT,
              }}>
              None
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.imagePickContainer}>
        <TouchableOpacity
          onPress={() => onChooseImage!(item.uri)}
          activeOpacity={0.95}
          style={styles.listImageBox}>
          <FastImage
            source={{
              uri: generateImageURL(item.uri),
              priority: FastImage.priority.high
            }}
            style={{
              width: '100%',
              height: '100%',
            }}
          />
        </TouchableOpacity>
      </View>
    );
  }, [contextValue, images]);

  if (screenStatus === 'loading') {
    return <TabViewLazyLoader />;
  }

  return (
    <View style={styles.contentContainer}>

      {screenStatus === 'screen-loading' && <ScreenModalLoader isVisiable={true} />}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-evenly',
          height: moderateScale(55),
        }}>
        <View
          style={{
            flex: 0.18,
          }}>
          <BaseTouchableButton
            style={{
              width: '100%',
              height: '100%',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => onClickClose && onClickClose()}>
            <Ionicons
              name="close"
              size={moderateScale(28)}
              color={Colors[contextValue?.currentAppTheme!].TEXT}
            />
          </BaseTouchableButton>
        </View>
        <View style={{ flex: 0.78, alignItems: 'stretch' }}>
          {userDetails?.role === 'SUPERADMIN' && (
            <BaseTouchableButton
              style={{
                width: '100%',
                height: '100%',
                justifyContent: 'center',
              }}
              onPress={() => handleImageUpload()}>
              <View style={styles.uploadBtnContainer}>
                <Text
                  style={{
                    fontFamily: Fonts.SemiBold,
                    fontSize: moderateScale(14),
                    color: Colors.dark.WHITE,
                  }}>
                  {t('common:upload_img')}
                </Text>
                <Feather
                  name="upload"
                  size={moderateScale(20)}
                  color={Colors.dark.WHITE}
                />
              </View>
            </BaseTouchableButton>
          )}
        </View>
      </View>

      <View style={{ flex: 1, height: '100%' }}>
        <FlatList
          data={images}
          ref={listRef}
          keyExtractor={(_, index) => index.toString()}
          contentContainerStyle={{
            flexGrow: 1,
            alignContent: 'space-around',
            padding: moderateScale(8),
          }}
          numColumns={3}
          overScrollMode={'never'}
          renderItem={({ item, index }) => {
            return (
              <ImagePickerComponent
                item={item}
                index={index}
                key={`${index}`}
              />
            );
          }}
          ListEmptyComponent={() => <EmptyListContainer />}
        />
      </View>
      
      <MediaPermissionModal
        ref={permissionRef}
        message={t('messages:endorsement_image_upload')}
      />
    </View>
  );
};

export default memo(SheetImagePickerComponent);

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    contentContainer: {
      flex: 1,
    },
    uploadBtnContainer: {
      width: '100%',
      height: '65%',
      backgroundColor: Colors[theme].PRIMARY_COLOR,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: moderateScale(10),
      borderRadius: moderateScale(10),
    },
    listImageBox: {
      width: '92%',
      height: '92%',
      backgroundColor: '#f0f0ff',
      overflow: 'hidden',
      borderRadius: moderateScale(12),
    },
    imagePickContainer: {
      width: IMAGE_BOX_WIDTH,
      height: undefined,
      aspectRatio: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
