import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Modal,
  Pressable
} from 'react-native';
import React, {
  createRef,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import {Colors, DEVICE_WIDTH, Fonts, moderateScale} from '@utils/theme';
import FastImage from 'react-native-fast-image';
import {RootStackScreenProps} from '@utils/navigation';
import {ThemeContext} from '@context/ThemeContext';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import {useTranslation} from 'react-i18next';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BaseLabelTextinput from '@components/others/BaseLabelTextinput';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import {
  triggerToastMessage,
  Logger,
  generateImageURL,
  createVideoThumbnailURL,
} from '@services/index';
import {updateNewsApi, createNewsApi, createStanceApi, updateStanceApi} from '@services/apis';
import {ImageResponseType, StanceItemType} from '@types';
import BaseTextInput from '@components/others/BaseTextInput';
import BaseButton from '@components/buttons/BaseButton';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

const ROUTE_NAME = 'AddStancesScreen';

const AddStancesScreen: React.FC<RootStackScreenProps<'AddStancesScreen'>> = ({
  route,
  navigation,
}) => {
  const StancesDetailsItem = route.params.StancesDetailsItem;

  const contextValue = useContext(ThemeContext);
  const {t} = useTranslation();
  const styles = styling(contextValue?.currentAppTheme!);
  const inputRefList = new Array(2).fill('_').map(_ => createRef<TextInput>());

  const [modalVisiable, setModalVisiable] = useState<boolean>(false);
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');
  const [details, setDetails] = useState<StanceItemType>({
    id: 0,
    link: '',
    name: '',
    description: '',
  });

  console.log(StancesDetailsItem);

  useEffect(() => {
    StancesDetailsItem !== null &&
      setDetails(prev => ({
        ...prev,
        id: StancesDetailsItem.id,
        link: StancesDetailsItem.link,
        name: StancesDetailsItem.name,
        description: StancesDetailsItem.description,
      }));
  }, [StancesDetailsItem]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => {
        return (
          <BaseTouchableButton
            onPress={handleStancesEdit}
            style={styles.headerLabelContainerStyle}>
            <Text style={styles.headerLabelStyle}>{t('common:post')}</Text>
          </BaseTouchableButton>
        );
      },
    });
  }, [navigation, details]);

  const handleAddStances = async (e: StanceItemType) => {
    try {
      setScreenStatus('screen-loading');

      const BODY = new FormData();

      BODY.append('name', e.name);
      BODY.append('description', e?.description);
      BODY.append('type', 'IMG');
      BODY.append('link', e.link);

      const result = (await createStanceApi(BODY)).data;

      console.log('result', result);

      navigation.goBack();

      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-handleAddStances`, JSON.stringify(error), true);
    }
  };

  const handleStancesUpdate = async (e: StanceItemType) => {
    try {
      setScreenStatus('screen-loading');

      const BODY = {
        name : e.name,
        description : e.description,
        link : e.link,
        type : 'IMG'
      }

      console.log(BODY);
      const result = (await updateStanceApi(e?.id!, BODY)).data;

      console.log(result);

      navigation.pop(2);

      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-handleStancesUpdate`, error, true);
    }
  };

  const handleStancesEdit = useCallback(() => {

    if (details.link?.trim().length === 0) {
      triggerToastMessage({
        message: t('messages:stances_link'),
        type: 'warning',
      });
      return;
    }
    
    if (details.name.trim().length === 0) {
      triggerToastMessage({
        message: t('messages:stances_title'),
        type: 'warning',
      });
      return;
    }

    if (details.description.trim().length === 0) {
      triggerToastMessage({
        message: t('messages:stances_description'),
        type: 'warning',
      });
      return;
    }

    StancesDetailsItem === null
      ? handleAddStances(details)
      : handleStancesUpdate(details);
  }, [details]);

  const handleOnChangeText = useCallback(
    (key: 'name' | 'description' | 'link', value: string) => {
      details[key] = value;
      setDetails({...details});
    },
    [details],
  );

  const onPressModalSubmit = useCallback(() => {
    if (details.link?.replace(/\s+/g, ' ').trim().length === 0) {
      triggerToastMessage({
        message: t('messages:enter_youtube_link'),
        type: 'warning',
      });
      return;
    }

    setModalVisiable(false);
  }, [details, modalVisiable]);

  return (
    <BaseLayout>
      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={true}
        indicatorStyle={contextValue?.currentAppTheme === 'dark' ? 'white' : 'black'}
        overScrollMode={'never'}
        keyboardShouldPersistTaps={'handled'}
        disableScrollOnKeyboardHide
        bounces={false}
        bouncesZoom={false}
        alwaysBounceVertical={false}
        pinchGestureEnabled={false}
        scrollEventThrottle={16}
        bottomOffset={25}
      >
        <View style={styles.imageContainer}>
          {details.link && <FastImage
            source={{
              uri: createVideoThumbnailURL(details.link, 'sddefault'),
              priority: FastImage.priority.high
            }}
            style={{
              width: '100%',
              height: '100%',
            }}
            resizeMode={'cover'}
          />}
          <BaseTouchableButton
            activeOpacity={0.95}
            style={styles.imageCoverContainer}
            onPress={() => setModalVisiable(true)}>
            <Ionicons
              name="logo-youtube"
              size={moderateScale(50)}
              color={Colors[contextValue?.currentAppTheme!].TEXT_REVERSE}
            />

            <Text
              style={{
                fontFamily: Fonts.SemiBold,
                fontSize: moderateScale(16),
                color: Colors[contextValue?.currentAppTheme!].TEXT_REVERSE,
              }}>
              Add youtube link
            </Text>
          </BaseTouchableButton>
        </View>

        <View style={styles.titleContainer}>
          <BaseLabelTextinput
            label={t('Title')}
            value={details.name}
            placeholder={t('placeholders:enter_title')}
            style={{fontSize: moderateScale(18), fontFamily: Fonts.SemiBold}}
            onChangeText={e => handleOnChangeText('name', e)}
            onSubmitEditing={() => inputRefList[1].current?.focus()}
          />
        </View>

        <View style={{flexDirection: 'row'}}>
          <View
            style={[styles.deviderStyle, {width: '77%', borderStyle: 'solid'}]}
          />
          <View
            style={[styles.deviderStyle, {width: '23%', borderStyle: 'dotted'}]}
          />
        </View>

        {/* <View style={styles.titleContainer}>
          <BaseLabelTextinput
            inputRef={inputRefList[0]}
            label={t('Quick Description')}
            value={details.link}
            placeholder={t('placeholders:enter_quick_des')}
            style={{fontSize: moderateScale(16), fontFamily: Fonts.Medium}}
            onChangeText={e => handleOnChangeText('link', e)}
            onSubmitEditing={() => inputRefList[1].current?.focus()}
          />
        </View> */}

        <View style={styles.titleContainer}>
          <BaseLabelTextinput
            inputRef={inputRefList[1]}
            label={t('Description')}
            value={details.description}
            placeholder={t('placeholders:enter_description')}
            style={{fontSize: moderateScale(16), fontFamily: Fonts.Medium}}
            onChangeText={e => handleOnChangeText('description', e)}
          />
        </View>
      </KeyboardAwareScrollView>

      <Modal visible={modalVisiable} onRequestClose={() => setModalVisiable(false)} transparent={true}>
        <Pressable
          onPress={() => setModalVisiable(false)}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.3)',
          }}>
          <Pressable style={styles.modalContainer}>
            <Text
              style={{
                fontFamily: Fonts.Medium,
                fontSize: moderateScale(16),
                color: Colors[contextValue?.currentAppTheme!].TEXT,
              }}>
              Youtube Link&nbsp;:&nbsp;
            </Text>

            <BaseTextInput
              value={details.link}
              placeholder={t('placeholders:enter_youtube_link')}
              style={{fontSize: moderateScale(16), fontFamily: Fonts.Medium}}
              externelStyle={{paddingHorizontal:moderateScale(15)}}
              onChangeText={e => handleOnChangeText('link', e)}
            />

            <BaseButton
              label={t('common:submit')}
              style={styles.modalBtnStyle}
              externalLabelStyle={{
                color: Colors.dark.WHITE,
              }}
              onPress={onPressModalSubmit}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </BaseLayout>
  );
};

export default AddStancesScreen;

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
      flexDirection: 'row',
      gap: moderateScale(15),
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
    modalContainer: {
      width: '90%',
      backgroundColor: Colors[theme].BACKGROUND,
      borderRadius: moderateScale(15),
      padding: moderateScale(12),
      gap: moderateScale(20),
    },
    modalBtnStyle: {
      width: '100%',
      backgroundColor: Colors[theme].PRIMARY_COLOR,
      borderRadius: moderateScale(5),
    },
  });
