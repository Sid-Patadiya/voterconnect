import { FlatList, StyleSheet, Text, View } from 'react-native';
import React, { memo, useCallback, useContext, useEffect, useState } from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import { RootStackNavigationProps, TopTabScreenProps } from '@utils/navigation';
import BaseButton from '@components/buttons/BaseButton';
import { useTranslation } from 'react-i18next';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { useStore } from '@store/store';
import AskQuestionModalComponent from '@components/layout/AskQuestionModalComponent';
import ChatMessageComponent from '@components/others/ChatMessageComponent';
import { ThemeContext } from '@context/ThemeContext';
import ScreenLabelTab from '@components/others/ScreenLabelTab';
import { useNavigation } from '@react-navigation/native';
import QuestionCategoryContainer from '@components/containers/QuestionCategoryContainer';
import { CategoryItemType, ChatMessageItemType } from '@types';
import { Logger, displayErrorMessage, triggerToastMessage } from '@services/index';
import {
  createQNAApi,
  deleteQuestionApi,
  fetchAllQuestionApi,
} from '@services/apis';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import EmptyListContainer from '@components/containers/EmptyListContainer';
import { useIsFocused } from '@react-navigation/native';

const ROUTE_NAME = 'ChatScreen';

const AskQuestionButton: React.FC<{ toggalModal: () => void; }> = memo((props) => {

  const store = useStore();
  const { t } = useTranslation()
  const navigation = useNavigation<RootStackNavigationProps>();
  const contextValue = useContext(ThemeContext);
  const styles = styling(contextValue?.currentAppTheme!);

  const details = store.userDetails;

  if (details === null) {
    return (
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'space-around',
          height: moderateScale(52),
        }}>
        <Text
          style={{
            fontSize: moderateScale(14),
            fontFamily: Fonts.Medium,
            color: Colors[contextValue?.currentAppTheme!].TEXT,
          }}>
          {t('common:ask_question_warn')}
        </Text>
        <BaseTouchableButton
          onPress={() => navigation.navigate('SigninScreen')}>
          <Text
            style={{
              fontFamily: Fonts.Medium,
              fontSize: moderateScale(13.5),
              color: Colors[contextValue?.currentAppTheme!].SECONDARY_COLOR,
            }}>
            {t('common:sign_in')}
          </Text>
        </BaseTouchableButton>
      </View>
    );
  }

  if (details.role === 'SUPPORTER') return null;

  return (
    <View>
      <BaseButton
        label={t('common:ask_question')}
        onPress={() => props?.toggalModal && props?.toggalModal()}
        style={styles.askQuestionButtonStyle}
        externalLabelStyle={{
          color: Colors.light.WHITE
        }}
      />
    </View>
  );
});

const ChatScreen: React.FC<TopTabScreenProps<'ChatScreen'>> = () => {
  const { t } = useTranslation();
  const contextValue = useContext(ThemeContext);

  const [selectedCategory, setSelectedCategory] =
    useState<CategoryItemType | null>(null);
  const [isModalVisible, setIsModalVisiable] = useState<boolean>(false);
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');
  const [chats, setChats] = useState<ChatMessageItemType[]>([]);

  const toggalModal = useCallback(() => setIsModalVisiable(!isModalVisible), [isModalVisible]);

  const handleOnSubmitQuestion = useCallback((e: string, category: CategoryItemType) => {
    toggalModal();
    handleCreateQuestion(e, category);
  }, [chats, isModalVisible])

  useEffect(() => {
    handleFetchQuestions();
  }, [selectedCategory]);

  const handleFetchQuestions = async () => {
    try {
      console.log("selectedCategory", selectedCategory)
      setScreenStatus('loading');
      const response = (await fetchAllQuestionApi({ categoryId: selectedCategory?.id })).data;

      setChats(response);
      setScreenStatus('success');
    } catch (error) {
      Logger(ROUTE_NAME, error, true);
      setScreenStatus('error');
    }
  };

  const handleCreateQuestion = async (
    e: string,
    category: CategoryItemType,
  ) => {
    try {
      setScreenStatus('screen-loading');

      let body = {
        name: e,
        categoryId: category?.id,
      };
      const response = (await createQNAApi(body)).data;

      setChats([response, ...chats]);
      setScreenStatus('success');
    } catch (error) {
      Logger(ROUTE_NAME, error, true);
      setScreenStatus('error');
    }
  };

  const handleDeleteQuestion = async (e: ChatMessageItemType) => {
    try {
      setScreenStatus('screen-loading');

      const response = (await deleteQuestionApi(e.id!)).data;

      console.log('RESSSS', response, e.id);
      const newChats = chats.filter((ele) => ele.id !== e.id);
      setChats([...newChats])
      // handleFetchQuestions()
      setScreenStatus('success');
    } catch (error) {
      Logger(ROUTE_NAME, error, true);
      setScreenStatus('error');
    }
  };

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <BaseLayout>
      <ScreenLabelTab label={t('common:forum')} width={moderateScale(100)} />

      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      {/* HEADER SECTION */}
      <View style={styles.headerPartStyle}>
        <AskQuestionButton toggalModal={toggalModal} />

        <View style={styles.headerInnerPartStyle}>
          <Text
            style={{
              fontFamily: Fonts.Regular,
              fontSize: moderateScale(15.5),
              color: Colors['light'].DARK_GREY_COLOR,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}>
            {t('common:filter')}&nbsp;:
          </Text>

          <QuestionCategoryContainer
            selectedCategory={selectedCategory}
            onChangeCategory={setSelectedCategory}
            translator={t}
          />
        </View>
      </View>

      <AskQuestionModalComponent
        visible={isModalVisible}
        onRequestClose={toggalModal}
        animationType={'fade'}
        onClickBack={toggalModal}
        onClickSubmit={handleOnSubmitQuestion}
      />

      <View style={{ flexGrow: 1, flex: 1 }}>
        <FlatList
          data={chats}
          keyExtractor={(_, index) => index.toString()}
          overScrollMode={'never'}
          refreshing={false}
          onRefresh={() => handleFetchQuestions()}
          contentContainerStyle={{ flexGrow: 1, paddingVertical: moderateScale(10) }}
          ListEmptyComponent={() => <EmptyListContainer />}
          ItemSeparatorComponent={() => (
            <View style={{ margin: moderateScale(3) }} />
          )}
          renderItem={({ item, index }) => (
            <ChatMessageComponent
              item={item}
              key={`${index}`}
              handleDeleteQuestionOnClick={() => handleDeleteQuestion(item)}
            />
          )}
        />
      </View>
    </BaseLayout>
  );
};

export default ChatScreen;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    askQuestionButtonStyle: {
      backgroundColor: Colors[theme].PRIMARY_COLOR,
      height: moderateScale(52),
      borderRadius: moderateScale(10),
      borderWidth: StyleSheet.hairlineWidth + 0.2,
      borderColor: Colors[theme].BORDER,
    },
    headerPartStyle: {
      padding: moderateScale(15),
      backgroundColor: Colors[theme].BACKGROUND,
      elevation: 2,
      shadowColor: Colors[theme].TEXT,
      borderBottomWidth: StyleSheet.hairlineWidth + 0.5,
      borderBottomColor: Colors[theme].DARK_GREY_COLOR,
    },
    headerInnerPartStyle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      marginTop: moderateScale(15),
    },
  });
