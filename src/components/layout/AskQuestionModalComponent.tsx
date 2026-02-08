import {
  StyleSheet,
  Text,
  View,
  ModalProps,
  ModalBaseProps,
  Modal,
  TextInput,
  Alert,
  Pressable,
  Keyboard,
} from 'react-native';
import React, { useState, useContext, useEffect, memo } from 'react';
import {
  Colors,
  DEVICE_HEIGHT,
  DEVICE_WIDTH,
  Fonts,
  moderateScale,
} from '@utils/theme';
import BaseButton from '@components/buttons/BaseButton';
import { ThemeContext } from '@context/ThemeContext';
import { CategoryItemType } from '@types';
import QuestionCategoryContainer from '@components/containers/QuestionCategoryContainer';
import { triggerToastMessage } from '@services/index';
import { useTranslation } from 'react-i18next';
import useKeyboard from '@hooks/useKeyboad';

interface AskQuestionModalComponentProps extends ModalBaseProps {
  onClickBack?: () => void;
  onClickSubmit?: (message: string, category: CategoryItemType) => void;
}

const AskQuestionModalComponent: React.FC<
  AskQuestionModalComponentProps
> = props => {
  const { onClickBack, onClickSubmit } = props;
  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();

  const { keyboardHeight } = useKeyboard();

  console.log("keyboardHeight", keyboardHeight)

  const [questionContent, setQuestionContent] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryItemType | null>(null);

  useEffect(() => {
    if (props.visible) {
      setSelectedCategory(null);
      setQuestionContent('');
    }
  }, [props.visible])

  const handleClickSubmit = () => {

    const FINAL_QUENSTION = questionContent.replace(/\s+/g, ' ').trim();

    if (FINAL_QUENSTION.length < 20) {
      triggerToastMessage({
        message: t('messages:atleast_20_characters'),
        type: 'warning'
      });
      return;
    }

    if (selectedCategory === null) {
      triggerToastMessage({
        message: t('messages:choose_category'),
        type: 'warning'
      });
      return;
    }
    // \n\n${t('common:submit_question_note')
    Alert.alert(
      t('common:submit_question'),
      `${t('common:submit_question_warn')}`,
      [
        {
          text: 'Cancel',
          onPress: () => null,
          style: 'cancel',
        },
        {
          text: 'Submit',
          onPress: () => onClickSubmit && onClickSubmit(questionContent, selectedCategory),
          style: 'default',
        },
      ],
      {
        cancelable: true,
      },
    );
  };

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <Modal {...props} transparent={true}>
      <Pressable onPress={onClickBack} style={styles.container}>
        <Pressable onPress={() => Keyboard.dismiss()} style={styles.innerContainer}>
          {/* <View style={styles.backBtnContainer}>
            <BaseTouchableButton
              onPress={onClickBack}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: moderateScale(8),
              }}>
              <Ionicons
                name="chevron-back-circle-outline"
                size={moderateScale(24)}
                color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
              />
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: moderateScale(15),
                  color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
                }}>
                Back
              </Text>
            </BaseTouchableButton>
          </View> */}

          <View
            style={{
              height: moderateScale(100),
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text
              style={{
                fontFamily: Fonts.Regular,
                fontSize: moderateScale(28),
                color: Colors[contextValue?.currentAppTheme!].WHITE,
              }}>
              Ask Question
            </Text>
          </View>

          <View style={[styles.contentContainer, { marginBottom: keyboardHeight }]}>
            <View
              style={{ alignItems: 'center', marginVertical: moderateScale(10) }}>
              <QuestionCategoryContainer
                onChangeCategory={setSelectedCategory}
                selectedCategory={selectedCategory}
                translator={t}
              />
            </View>

            <View style={{ marginHorizontal: moderateScale(15) }}>
              <TextInput
                defaultValue={questionContent}
                value={questionContent}
                onChangeText={setQuestionContent}
                style={styles.textInputStyle}
                placeholder={t('placeholders:type_here').concat('.....')}
                multiline={true}
                maxLength={600}
                selectionColor={Colors.dark.PRIMARY_LIGHT_COLOR}
                cursorColor={Colors.dark.PRIMARY_COLOR}
                textAlign={'left'}
                textBreakStrategy={'balanced'}
                textAlignVertical={'top'}
                returnKeyType='done'
                placeholderTextColor={
                  Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR
                }
              />
            </View>

            <View
              style={{
                height: moderateScale(40),
                justifyContent: 'flex-end',
                marginHorizontal: moderateScale(15),
              }}>
              {(questionContent.length >= 20) ?
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    fontSize: moderateScale(15),
                    color: Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR,
                  }}>{`Maximum characters : 600 ( ${Math.abs(600 - questionContent.length)} )`}</Text>
                :
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    fontSize: moderateScale(15),
                    color: Colors[contextValue?.currentAppTheme!].RED,
                  }}>{`Minimum characters : 20 ( ${Math.abs(20 - questionContent.length)} )`}</Text>}
            </View>

            <View>
              <BaseButton
                label="Submit"
                style={{
                  backgroundColor:
                    Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
                  borderRadius: 0,
                  marginTop: moderateScale(8),
                }}
                externalLabelStyle={{
                  color: Colors[contextValue?.currentAppTheme!].WHITE
                }}
                onPress={() => handleClickSubmit()}
              />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default memo(AskQuestionModalComponent);

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.85)',
    },
    innerContainer: {
      // height: DEVICE_HEIGHT,
      width: DEVICE_WIDTH,
    },
    backBtnContainer: {
      justifyContent: 'center',
      height: moderateScale(55),
      paddingHorizontal: moderateScale(18),
    },
    contentContainer: {
      height: undefined,
      backgroundColor: Colors[theme].BACKGROUND,
    },
    filterOptionContainerStyle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-evenly',
      height: moderateScale(50),
      width: '100%',
      alignSelf: 'center',
      borderBottomWidth: 0.6,
      borderColor: Colors[theme].BORDER,
      marginHorizontal: moderateScale(15),
    },
    labelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(15),
      color: Colors[theme].TEXT,
      textTransform: 'capitalize',
    },
    textInputStyle: {
      fontFamily: Fonts.Regular,
      fontSize: moderateScale(20),
      color: Colors[theme].TEXT,
      textAlign: 'left',
      height: moderateScale(145),
    },
    modalContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    listContainerStyle: {
      backgroundColor: Colors[theme].BACKGROUND,
      maxHeight: moderateScale(360),
      width: '95%',
      paddingHorizontal: moderateScale(15),
      paddingVertical: moderateScale(20),
      borderRadius: moderateScale(12),
      borderWidth: 0.6,
      borderColor: Colors[theme].GREY,
    },
    listLabelStyle: {
      fontFamily: Fonts.Bold,
      fontSize: moderateScale(16),
      color: Colors[theme].TEXT,
      textAlign: 'center',
      textTransform: 'capitalize',
    },
  });
