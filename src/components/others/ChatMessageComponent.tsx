import {
  StyleSheet,
  Text,
  View,
  ViewProps,
  Animated,
  Alert,
  ActivityIndicator,
} from 'react-native';
import React, {
  memo,
  useContext,
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import AdminTagChevron from './AdminTagChevron';
import FastImage from 'react-native-fast-image';
import {DummyProfileImage} from '@assets/images';
import ChatMessageReplyComponent from './ChatMessageReplyComponent';
import {ThemeContext} from '@context/ThemeContext';
import {
  fetchAllAnswerApi,
  deleteAnswerApi,
  createAnswerApi,
} from '@services/apis/chat';
import {axiosInstance} from '@utils/api';
import {ChatMessageItemType} from '@types';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useTranslation} from 'react-i18next';
import {useStore} from '@store/store';
import ReplyModalContainer from '@components/layout/ReplyModalContainer';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import {
  Logger,
  displayErrorMessage,
  triggerToastMessage,
} from '@services/index';
import { useIsFocused } from '@react-navigation/native';

interface ChatMessageComponentProps extends ViewProps {
  item: ChatMessageItemType;
  handleDeleteQuestionOnClick: () => void;
}

const ChatMessageComponent: React.FC<ChatMessageComponentProps> = ({
  item,
  handleDeleteQuestionOnClick,
}) => {
  const contextValue = useContext(ThemeContext);

  const {t} = useTranslation();
  const store = useStore();
  const isFocused = useIsFocused()

  const userDetails = store.userDetails;
  const styles = styling(contextValue?.currentAppTheme!);
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<ChatMessageItemType[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatMessageItemType | null>(null);
  const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');
  const [isModalReplyVisible, setIsModalReplyVisible] = useState<boolean>(false);

  const swipeableRow = useRef<Swipeable>(null);

  const closeRow = () => swipeableRow.current?.close();

  useEffect(() => {
    handleFetchAnswers();
  }, [item]);

  useEffect(() => {
    if(!isFocused){
      closeRow();
    }
  },[isFocused])


  const handleFetchAnswers = async () => {
    try {
      setLoading(true);

      const response = (
        await fetchAllAnswerApi({parentId: item?.id, type: 'QUE'})
      ).data;

      console.log('response', response, item.id);

      setData(response);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      // console.log(err.response.data && err.response.data);
      Logger('ChatMessageComponent:[handleFetchAnswers]', err, true);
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
      Logger('ChatMessageComponent', error, true);
      setScreenStatus('error');
    }
  };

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
        type: 'QUE',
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

  const deleteThisBlock = () => {
    Alert.alert(t('common:delete_post'), t('common:delete_post_warn'), [
      {
        text: t('common:cancel'),
        onPress: () => null,
      },
      {
        text: t('common:delete'),
        onPress: () => {
          handleDeleteQuestionOnClick && handleDeleteQuestionOnClick();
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
          {/* <Text style={styles.deleteText}>Delete</Text> */}
          <Ionicons
            name="trash-outline"
            size={moderateScale(28)}
            color={Colors.dark.WHITE}
          />
        </BaseTouchableButton>
      </Animated.View>
    );
  };

  const handleOnClickReply = useCallback(
    (e: ChatMessageItemType) => {
      setSelectedChat(e);
      setIsModalReplyVisible(true);
    },
    [],
  );

  const resetReplySelection = useCallback(() => {
    setSelectedChat(null);
    setIsModalReplyVisible(false);
  }, []);

  const SWIPE_ENABLED = useMemo(() => {
    return (
      userDetails?.role === 'SUPERADMIN' ||
      userDetails?.role === 'ADMIN' ||
      userDetails?.role === 'VOLENTIER'
    );
  }, [userDetails]);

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
        enabled={SWIPE_ENABLED}
        //   onSwipeableWillOpen={closeRow}
        renderRightActions={(progress, dragX) =>
          renderRightActions(progress, dragX, 4)
        }>
        <View style={styles.container}>
          <View>
            <View
              style={{
                flexDirection: 'row',
                gap: moderateScale(8),
                justifyContent: 'flex-end',
              }}>
              <Text style={styles.chatHeaderTextStyle}>
                {item?.category?.name || ''}
              </Text>
              <Text style={styles.chatHeaderTextStyle}>
                {new Date(item?.createdAt!).toLocaleDateString()}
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
                  {item?.author}
                </Text>
              </View>
              <View>{item?.isAdmin && <AdminTagChevron />}</View>
            </View>

            <View
              style={{
                marginTop: moderateScale(8),
                marginBottom: moderateScale(5),
              }}>
              <Text style={styles.messageStyle}>{item?.name}</Text>
            </View>
          </View>
          <View>
            {SWIPE_ENABLED && (
              <BaseTouchableButton
                onPress={() => handleOnClickReply(item)}
                style={{alignItems: 'flex-end'}}>
                <Text
                  style={[
                    styles.chatHeaderTextStyle,
                    {
                      color: Colors['light'].PRIMARY_COLOR,
                      fontSize: moderateScale(13.5),
                      textTransform: 'lowercase',
                    },
                  ]}>
                  {t('common:reply')}
                </Text>
              </BaseTouchableButton>
            )}
          </View>
        </View>
      </Swipeable>

      {!loading &&
        data.map((ele, index) => (
          <ChatMessageReplyComponent
            displayReply={true}
            handleOnClickReplyDelete={() => handleDeleteAnswer(ele)}
            key={`${index}`}
            details={ele}
          />
        ))}
      {loading && (
        <ActivityIndicator color={Colors.dark.PRIMARY_COLOR} size={'large'} />
      )}
    </>
  );
};

export default memo(ChatMessageComponent);

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      padding: moderateScale(12),
      backgroundColor: Colors[theme].BACKGROUND,
      borderWidth: 0,
      borderColor: Colors[theme].LIGHT_GREY,
      borderRadius: moderateScale(12),
      elevation: 2,
      shadowColor: Colors[theme].TEXT,
      shadowOffset: {
        width : 1,
        height : 1
      },
      shadowOpacity: 0.25,
      shadowRadius: 5,
      marginVertical: moderateScale(3),
      marginHorizontal: moderateScale(10)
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
      borderColor: Colors[theme].DARK_GREY_COLOR,
    },
    profileLabelStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(15.5),
      color: Colors[theme].TEXT,
      textAlign: 'left',
      textTransform: 'capitalize',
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
