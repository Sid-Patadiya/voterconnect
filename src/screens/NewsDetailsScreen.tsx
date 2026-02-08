import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import FastImage from 'react-native-fast-image';
import { RootStackScreenProps } from '@utils/navigation';
import { ThemeContext } from '@context/ThemeContext';
import { CommonActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { generateImageURL, Logger } from '@services/index';
import { useStore } from '@store/store';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import { ILoadingType } from '@types';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import FontAwesome from 'react-native-vector-icons/FontAwesome5';
import { deleteNewsApi } from '@services/apis';
import { EventRegister } from 'react-native-event-listeners';
import WebView from 'react-native-webview';

const ROUTE_NAME = 'NewsDetailsScreen';

const NewsDetailsScreen: React.FC<RootStackScreenProps<'NewsDetailsScreen'>> = ({ navigation, route }) => {

  const NewDetailsItem = route.params.newsItem;

  const [screenStatus, setScreenStatus] = useState<ILoadingType>('nothing');

  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();
  const store = useStore();
  const styles = styling(contextValue?.currentAppTheme!);

  const userDetails = store.userDetails;

  useLayoutEffect(() => {
    (userDetails?.role === 'ADMIN' || userDetails?.role === 'SUPERADMIN') &&
      navigation.setOptions({
        headerRight: () => {
          return (
            <Menu style={styles.headerLabelContainerStyle}>
              <MenuTrigger>
                <View style={{ width: moderateScale(40), alignItems: 'flex-end', paddingVertical: moderateScale(10) }}>
                  <FontAwesome
                    name='ellipsis-v'
                    size={moderateScale(22)}
                    color={Colors[contextValue?.currentAppTheme!].TEXT}
                  />
                </View>
              </MenuTrigger>
              <MenuOptions>
                <MenuOption
                  style={{
                    height: moderateScale(40),
                    borderBottomWidth: 1,
                    borderColor: Colors[contextValue?.currentAppTheme!].BORDER,
                    paddingHorizontal: moderateScale(20),
                    justifyContent: 'center'
                  }} onSelect={handleNewsDelete}>
                  <Text style={[styles.headerLabelStyle, { color: Colors.dark.RED }]}>{t('common:delete')}</Text>
                </MenuOption>
                <MenuOption style={{ height: moderateScale(40), paddingHorizontal: moderateScale(20), justifyContent: 'center' }} onSelect={handleNewsEdit} >
                  <Text style={styles.headerLabelStyle}>{t('common:edit')}</Text>
                </MenuOption>
              </MenuOptions>
            </Menu>
          );
        },
      });
  }, [navigation, userDetails]);

  const handleNewsEdit = useCallback(() => {
    navigation.dispatch(CommonActions.navigate('NewsEditScreen', { NewDetailsItem }))
  }, [NewDetailsItem]);


  const handleNewsDelete = useCallback(() => {

    async function confirmDeleteNew() {
      try {
        setScreenStatus('screen-loading');

        const result = (await deleteNewsApi(NewDetailsItem.id!)).data;

        Logger(`${ROUTE_NAME}-handleNewsDelete`, result);
        EventRegister.emit('fetchNewsDetails', null);
        setScreenStatus('nothing');
        navigation.goBack();
      } catch (error) {
        setScreenStatus('error');
        Logger(`${ROUTE_NAME}-handleNewsDelete`, error, true);
      }
    }

    Alert.alert(t('common:delete_news'), t('common:delete_user_warn').concat(NewDetailsItem?.name || 'News').concat('?'), [
      {
        text: t('common:cancel'),
        onPress: () => null,
      },
      {
        text: t('common:delete'),
        onPress: () => confirmDeleteNew(),
      },
    ]);

  }, [NewDetailsItem]);


  return (
    <BaseLayout>
      <ScrollView
        overScrollMode={'never'}
        contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.imageContainer}>
          <FastImage
            source={{
              uri: generateImageURL(`${NewDetailsItem.thumbnail}`),
              priority: FastImage.priority.high
            }}
            style={{
              width: '100%',
              height: '100%',
            }}
            resizeMode={'cover'}
          />
        </View>

        <View style={styles.titleContainer}>
          <Text style={styles.titleTextStyle}>
            {NewDetailsItem.name}
          </Text>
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
          <Text style={styles.descriptionTextStyle}>{NewDetailsItem.description}</Text>
        </View>
        {NewDetailsItem?.link && (
          <View style={{paddingHorizontal: moderateScale(20)}}>
            <Text
              style={[
                styles.descriptionTextStyle,
                {color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR},
              ]}
              onPress={() =>  navigation.navigate('NewsWebDetails', { url: NewDetailsItem?.link })}>
              Click here for more details
            </Text>
          </View>
        )}
      </ScrollView>


      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />
    </BaseLayout>
  );
};

export default NewsDetailsScreen;

const styling = (theme: 'light' | 'dark') =>
  StyleSheet.create({
    imageContainer: {
      width: '100%',
      height: moderateScale(240),
      backgroundColor: Colors[theme].LIGHT_GREY,
    },
    titleContainer: {
      padding: moderateScale(20),
      gap: moderateScale(20),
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
