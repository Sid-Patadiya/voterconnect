import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
  ModalBaseProps,
  Pressable
} from 'react-native';
import React, {memo, useState, useContext, useEffect} from 'react';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import BaseButton from '@components/buttons/BaseButton';
import FastImage from 'react-native-fast-image';
import {DummyProfileImage} from '@assets/images';
import {ThemeContext} from '@context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useStore } from '@store/store';

interface ReplyModalContainerProps extends ModalBaseProps {
    onClickReply?: (e: string) => void;
    onClickClose?: () => void;
}

const ReplyModalContainer: React.FC<ReplyModalContainerProps> = props => {

  const { onClickReply } = props;
  const contextValue = useContext(ThemeContext);
  const {t} = useTranslation();
  const store = useStore();

  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    if(props.visible){
      setMessage('');
    }
  },[props.visible])

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <Modal {...props} transparent={true} animationType={'fade'}>
      <Pressable
        style={styles.container}
        onPress={props.onClickClose}
      >
        <Pressable style={styles.contentContainer}>
          <View style={styles.headerContainer}>
            <View
              style={{
                flex: 0.15,
                alignItems: 'center',
                justifyContent: 'center',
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
            </View>
            <View
              style={{
                flex: 0.84,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <Text
                style={{
                  fontFamily: Fonts.SemiBold,
                  fontSize: moderateScale(15),
                  color: Colors[contextValue?.currentAppTheme!].TEXT,
                }}>
                {(store.userDetails && store.userDetails.name) || 'Guest'}
              </Text>

              <BaseButton
                label={'Reply'}
                style={{
                  height: moderateScale(32),
                  width: moderateScale(85),
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
                  borderRadius: moderateScale(5),
                }}
                externalLabelStyle={{
                  fontSize: moderateScale(13.5),
                  color: Colors.dark.WHITE
                }}
                onPress={() => onClickReply!(message)}
              />
            </View>
          </View>

          <View style={{flexGrow: 1, paddingHorizontal: moderateScale(12)}}>
            <View style={{flex: 1}}>
              <TextInput
                value={message}
                defaultValue={message}
                onChangeText={setMessage}
                style={styles.textStyle}
                multiline={true}
                textAlign={'left'}
                textAlignVertical={'top'}
                maxLength={150}
                cursorColor={Colors.dark.PRIMARY_COLOR}
                selectionColor={Colors.dark.PRIMARY_LIGHT_COLOR}
                placeholder={t('placeholders:type_your_message')}
                placeholderTextColor={Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR}
              />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default memo(ReplyModalContainer);

const styling = (theme : 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  contentContainer: {
    height: moderateScale(190),
    width: '95%',
    backgroundColor: Colors[theme].BACKGROUND,
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
  profileContainer: {
    width: moderateScale(35),
    height: moderateScale(35),
    aspectRatio: 1,
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    backgroundColor: Colors[theme].BACKGROUND,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors[theme].BORDER,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: moderateScale(58),
    paddingHorizontal: moderateScale(12),
    borderBottomWidth: 1,
    borderBottomColor: Colors[theme].BORDER,
  },
  textStyle: {
    fontFamily: Fonts.Medium,
    fontSize: moderateScale(14.5),
    color: Colors[theme].TEXT,
    textAlign: 'left',
    textAlignVertical: 'top',
    flex : 1,
    marginVertical: moderateScale(8),
  },
});
