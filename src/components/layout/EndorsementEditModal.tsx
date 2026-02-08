import {
  StyleSheet,
  Text,
  View,
  ViewProps,
  TouchableHighlight,
  TextInput,
  Keyboard,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import React, {
  memo,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import ReactNativeModal, { ModalProps } from 'react-native-modal';
import FastImage from 'react-native-fast-image';
import { ThemeContext } from '@context/ThemeContext';
import { Colors, moderateScale } from '@utils/theme';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import BaseTextInput from '@components/others/BaseTextInput';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BaseButton from '@components/buttons/BaseButton';
import { useTranslation } from 'react-i18next';
import { EndorsementsItemType, ImageResponseType } from '@types';
import { generateImageURL, triggerToastMessage } from '@services/index';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

interface EndorsementEditModalProps {
  isVisible: boolean;
  isLoading: boolean;
  selectedSheetImage: string | null;
  endorsementItem: EndorsementsItemType | null;
  onClickSave: (item: EndorsementsItemType, isUpdate: boolean) => void;
  onClickCancel: () => void;
  onClickImageUpload: () => void;
}

const EndorsementEditModal: React.FC<EndorsementEditModalProps> = ({
  isVisible,
  isLoading,
  endorsementItem,
  selectedSheetImage,
  onClickCancel,
  onClickSave,
  onClickImageUpload
}) => {
  const { t } = useTranslation();
  const positionRef = useRef<TextInput>(null);
  const contextValue = useContext(ThemeContext);
  const [details, setDetails] = useState<EndorsementsItemType>({
    id: 0,
    name: '',
    description: '',
    thumbnail: '',
    position: '',
  });
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    endorsementItem && setDetails({ ...endorsementItem });
    setImage(null)
  }, [endorsementItem, isVisible]);

  useEffect(() => {
    if (selectedSheetImage !== null) {
      setImage(selectedSheetImage);
      setDetails((prev) => ({ ...prev, thumbnail: selectedSheetImage }))
    } else {
      setImage(null);
      setDetails((prev) => ({ ...prev, thumbnail: '' }))
    };
  }, [selectedSheetImage]);

  const styles = styling(contextValue?.currentAppTheme!);

  const handleOnClickSubmit = useCallback(() => {

    if (details.name.replace(/\s+/g, ' ').trim().length === 0) {
      triggerToastMessage({
        message: t('messages:enter_name'),
        type: 'warning'
      })
      return;
    }

    if (details.position.replace(/\s+/g, ' ').trim().length === 0) {
      triggerToastMessage({
        message: t('messages:enter_position'),
        type: 'warning'
      })
      return;
    }

    Keyboard.dismiss();
    if (image === null) {
      onClickSave(details, true);
    } else {

      if (image) {
        onClickSave({ ...details, thumbnail: image }, true);
      } else {
        onClickSave({ ...details }, true);
      }
    }
  }, [details, image]);

  return (
    <ReactNativeModal isVisible={isVisible} backdropColor="rgba(0,0,0,0.5)">
      <View style={{ width: '100%', height: '100%' }}>
        <KeyboardAwareScrollView
          contentContainerStyle={{ flexGrow: 1,justifyContent:'center' }}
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
          <View style={styles.container}>
            <TouchableHighlight disabled={isLoading} style={styles.imageContainer}>
              <>
                {details?.thumbnail && (
                  <FastImage
                    source={{
                      uri: generateImageURL(`${details.thumbnail}`),
                      priority: FastImage.priority.high,
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                    }}
                    resizeMode={'cover'}
                  />
                )}
                <BaseTouchableButton
                  activeOpacity={0.95}
                  style={styles.imageCoverContainer}
                  disabled={isLoading}
                  onPress={() => onClickImageUpload()}>
                  <Ionicons
                    name="camera-reverse"
                    size={moderateScale(80)}
                    color={Colors[contextValue?.currentAppTheme!].TEXT_REVERSE}
                  />
                </BaseTouchableButton>
              </>
            </TouchableHighlight>

            <View>
              <BaseTextInput
                value={details.name}
                placeholder={t('common:new_name')}
                onChangeText={(e: string) =>
                  setDetails(prev => ({ ...prev, name: e }))
                }
                externelStyle={styles.inputExternalStyle}
                onSubmitEditing={() => positionRef.current?.focus()}
                editable={!isLoading}
              />
              <BaseTextInput
                inputRef={positionRef}
                value={details.position}
                placeholder={t('common:new_position')}
                externelStyle={styles.inputExternalStyle}
                keyboardType={'number-pad'}
                onChangeText={(e: string) =>
                  setDetails(prev => ({ ...prev, position: e }))
                }
                editable={!isLoading}
              />
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-evenly',
              }}>
              <BaseButton
                label="Cancel"
                disabled={isLoading}
                externalLabelStyle={{
                  color: Colors.dark.WHITE,
                  fontSize: moderateScale(16),
                }}
                style={[styles.btnStyle, { backgroundColor: Colors.dark.RED }]}
                onPress={() => onClickCancel()}
              />
              <BaseButton
                label="Submit"
                disabled={isLoading}
                isLoading={isLoading}
                externalLabelStyle={{
                  color: Colors.dark.WHITE,
                  fontSize: moderateScale(16),
                }}
                style={styles.btnStyle}
                onPress={handleOnClickSubmit}
              />
            </View>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </ReactNativeModal>
  );
};

export default memo(EndorsementEditModal);

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      backgroundColor: Colors[theme].BACKGROUND,
      borderRadius: moderateScale(15),
      overflow: 'hidden',
    },
    imageContainer: {
      backgroundColor: Colors[theme].BORDER,
      height: moderateScale(250),
      overflow: 'hidden',
    },
    imageCoverContainer: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
      backgroundColor: 'rgba(255,255,255,0.45)',
    },
    btnStyle: {
      flex: 0.45,
      backgroundColor: Colors.dark.PRIMARY_COLOR,
      borderRadius: 3,
      alignSelf: 'center',
      marginTop: moderateScale(6),
      marginBottom: moderateScale(15),
      height: moderateScale(43),
    },
    inputExternalStyle: {
      borderWidth: 1,
      borderRadius: 0,
      elevation: 0,
      margin: moderateScale(8),
      paddingHorizontal: moderateScale(15)
    },
  });
