import {StyleSheet, Text, View, ViewProps, Animated, Alert, ActivityIndicator} from 'react-native';
import React, {memo, useContext, useRef, useState, useEffect, useMemo, useCallback} from 'react';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import FontAwesome from 'react-native-vector-icons/FontAwesome6';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import FastImage from 'react-native-fast-image';
import AdminTagChevron from './AdminTagChevron';
import {DummyProfileImage} from '@assets/images';
import {ThemeContext} from '@context/ThemeContext';
import {ChatMessageItemType} from '@types';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useTranslation} from 'react-i18next';
import {fetchAllAnswerApi, deleteAnswerApi, createAnswerApi} from '@services/apis';
import { axiosInstance } from '@utils/api';
import { useStore } from '@store/store';
import ReplyModalContainer from '@components/layout/ReplyModalContainer';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import {
  Logger,
  displayErrorMessage,
  triggerToastMessage,
} from '@services/index';

interface ChatMessageReplyComponentProps extends ViewProps {
  details: ChatMessageItemType;
  handleOnClickReplyDelete: () => void;
  displayReply: boolean;
}

const ChatMessageReplyComponent: React.FC<ChatMessageReplyComponentProps> = ({
  details,
  handleOnClickReplyDelete,
  displayReply = true
}) => {
  const contextValue = useContext(ThemeContext);

  const [loading, setLoading] = useState<boolean>(displayReply);
  const [data, setData] = useState<ChatMessageItemType[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatMessageItemType | null>(null);
  const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');
  const [isModalReplyVisible, setIsModalReplyVisible] = useState<boolean>(false);

  const store = useStore();
  const {t} = useTranslation();
  const styles = styling(contextValue?.currentAppTheme!);
  const swipeableRow = useRef<Swipeable>(null);
  const userDetails = store.userDetails;

  useEffect(() => {
    displayReply && handleFetchAnswers();
  }, [displayReply]);

  const closeRow = () => swipeableRow.current?.close();

  const handleFetchAnswers = async () => {
    try {
      setLoading(true);
      const response = (
        await fetchAllAnswerApi({parentId: details?.id, type: 'ANS'})
      ).data;

      // console.log('response', response);

      setData(response);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      Logger('ChatMessageReplyComponent:[handleFetchAnswers]', err, true);
    }
  };

  const deleteThisBlock = () => {
    Alert.alert(t('common:delete_post'), t('common:delete_post_warn'), [
      {
        text: t('common:cancel'),
        onPress: () => null,
      },
      {
        text: t('common:delete'),
        onPress: () => {
          handleOnClickReplyDelete && handleOnClickReplyDelete();
          closeRow();
        },
      },
    ]);
  };

  const renderRightActions = (
    process: Animated.AnimatedInterpolation<string | number>,
    dragX: Animated.AnimatedInterpolation<string | number>,
    itemID: number,
  ) => {
    const scale = dragX?.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View style={{...styles.deleteButton, transform: [{scale}]}}>
        <BaseTouchableButton
          style={{
            height: '100%',
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => deleteThisBlock()}>
          <Ionicons
            name="trash-outline"
            size={moderateScale(28)}
            color={Colors.dark.WHITE}
          />
        </BaseTouchableButton>
      </Animated.View>
    );
  };

  const handleOnClickReply = useCallback((e: ChatMessageItemType) => {
      setSelectedChat(e);
      setIsModalReplyVisible(true);
  },[]);

  const handleCreateAnswer = async (
    e: string,
    selectedChatId: ChatMessageItemType
  ) => {
    const FINAL_REPLY = e.replace(/\s+/g, ' ').trim();

    if (FINAL_REPLY.length === 0) {
      triggerToastMessage({
        message: 'Please enter your answer.',
        type: 'warning',
      });
      return;
    }

    try {
      setScreenStatus('screen-loading');


      let body = {
        type: 'ANS',
        name: FINAL_REPLY,
        parentId: selectedChatId?.id,
      };

      const response = (await createAnswerApi(body)).data;

      setData([...data, response]);

      setIsModalReplyVisible(false);

      setScreenStatus('success');
    } catch (error) {
      Logger('ChatMessageComponent:[handleCreateAnswer]', error, true);
      displayErrorMessage(error);
      setScreenStatus('error');
    }
  };

  const handleDeleteAnswer = async (selectedChatId: ChatMessageItemType) => {
    try {
      setScreenStatus('screen-loading');

      const response = (await deleteAnswerApi(selectedChatId.id!)).data;

      console.log('resposen', response);
      const updatedData = data.filter(ele => ele.id !== selectedChatId.id!);
      setData([...updatedData]);

      setScreenStatus('success');
    } catch (error) {
      Logger('ChatMessageComponent:[handleDeleteAnswer]', error, true);
      setScreenStatus('error');
    }
  };

  const resetReplySelection = useCallback(() => {
    setSelectedChat(null);
    setIsModalReplyVisible(false);
  }, []);

  const SWIPE_ENABLED = useMemo(() => {
    return userDetails?.role === 'SUPERADMIN' || userDetails?.role === 'ADMIN' || userDetails?.role === 'VOLENTIER';
  },[userDetails]);

  return (
    <>
      <ReplyModalContainer
        visible={isModalReplyVisible}
        onClickReply={e =>
          handleCreateAnswer(e, selectedChat!)
        }
        onRequestClose={resetReplySelection}
        onClickClose={resetReplySelection}
      />

      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <Swipeable
        ref={swipeableRow}
        friction={2}
        rightThreshold={40}
        //   onSwipeableWillOpen={closeRow}
        enabled={SWIPE_ENABLED}
        renderRightActions={(progress, dragX) =>
          renderRightActions(progress, dragX, 4)
        }>
        <View style={[styles.container, { marginLeft: displayReply ? moderateScale(13) : moderateScale(65) }]}>
          <View
            style={{
              flex: 0.15,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <FontAwesome
              name="arrow-turn-up"
              size={moderateScale(22)}
              color={Colors['light'].DARK_GREY_COLOR}
              style={{
                transform: [{rotate: '90deg'}],
              }}
            />
          </View>
          <View style={styles.contentContainer}>
            <View>
              <View
                style={{
                  flexDirection: 'row',
                  gap: moderateScale(8),
                  justifyContent: 'flex-end',
                }}>
                <Text style={styles.chatHeaderTextStyle}>
                  {details?.category?.name}
                </Text>
                <Text style={styles.chatHeaderTextStyle}>
                  {new Date(details?.createdAt!).toLocaleDateString()}
                </Text>
              </View>
            </View>

            <View style={{paddingTop: moderateScale(8)}}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  gap: moderateScale(12),
                }}>
                <View style={styles.profileContainer}>
                  <FastImage
                    source={{
                      uri: DummyProfileImage.uri,
                      priority: FastImage.priority.high
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                    }}
                  />
                </View>
                <View>
                  <Text numberOfLines={1} style={styles.profileLabelStyle}>
                    {details?.author}
                  </Text>
                </View>
                <View>{details?.isAdmin && <AdminTagChevron />}</View>
              </View>

              <View
                style={{
                  marginTop: moderateScale(8),
                  marginBottom: moderateScale(5),
                }}>
                <Text style={styles.messageStyle}>{details?.name}</Text>
              </View>
            </View>
            <View>
              {(displayReply && SWIPE_ENABLED) && <BaseTouchableButton
                onPress={() => handleOnClickReply(details)}
                style={{alignItems: 'flex-end'}}>
                <Text
                  style={[
                    styles.chatHeaderTextStyle,
                    {
                      color: Colors['light'].PRIMARY_COLOR,
                      fontSize: moderateScale(13.5),
                      textTransform : 'lowercase'
                    },
                  ]}>
                  {t('common:reply')}
                </Text>
              </BaseTouchableButton>}
            </View>
          </View>
        </View>
      </Swipeable>

      {!loading && data.map((ele, index) => (
        <ChatMessageReplyComponent
          displayReply={false}
          handleOnClickReplyDelete={() => handleDeleteAnswer(ele)}
          key={`${index}`}
          details={ele}
        />
      ))}
      { loading && <ActivityIndicator color={Colors.dark.PRIMARY_COLOR} size={'large'} /> }
    </>
  );
};

export default memo(ChatMessageReplyComponent);

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      marginVertical: moderateScale(3.5),
      marginRight: moderateScale(13),
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
    },
    contentContainer: {
      flex: 0.84,
      backgroundColor: '#a3d4ff',
      padding: moderateScale(12),
      borderWidth: 0.5,
      borderColor: '#a3d4ff',
      borderRadius: moderateScale(12),
    },
    chatHeaderTextStyle: {
      fontFamily: Fonts.Regular,
      fontSize: moderateScale(12),
      color: Colors[theme].DARK_GREY_COLOR,
    },
    profileContainer: {
      width: moderateScale(36),
      height: moderateScale(36),
      aspectRatio: 1,
      borderRadius: moderateScale(20),
      overflow: 'hidden',
      backgroundColor: Colors[theme].BACKGROUND,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: Colors[theme].BORDER,
    },
    profileLabelStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(15.5),
      color: Colors[theme].TEXT,
      textAlign: 'left',
      textTransform: 'capitalize'
    },
    messageStyle: {
      fontFamily: Fonts.Regular,
      fontSize: moderateScale(14),
      color: Colors[theme].TEXT,
      textAlign: 'left',
    },
    deleteButton: {
      backgroundColor: Colors.light.RED,
      width: moderateScale(105),
      height: '95%',
      borderRadius: moderateScale(12),
      alignSelf: 'center',
    },
    deleteText: {
      color: Colors.light.WHITE,
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(15),
    },
  });
