import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import React, {
  useContext,
  useCallback,
  useRef,
  useState,
  useEffect,
} from 'react';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import Feather from 'react-native-vector-icons/Feather';
import BaseTextInput from '@components/others/BaseTextInput';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import {ThemeContext} from '@context/ThemeContext';
import {useTranslation} from 'react-i18next';
import {EndorsementsItemType, ImageResponseType} from '@types';
import {triggerToastMessage} from '@services/index';
import {useStore} from '@store/store';

const AddEndorsementComponent: React.FC<{
  onClickAddEndorsement: (e: EndorsementsItemType, isUpdate?: boolean) => void;
  onClickSelectImage: () => void;
}> = ({onClickAddEndorsement, onClickSelectImage}) => {
  const [newName, setNewName] = useState<string>('');
  const [newPosition, setNewPosition] = useState<string>('');
  const positionRef = useRef<TextInput>(null);

  const contextValue = useContext(ThemeContext);
  const {t} = useTranslation();
  const store = useStore();

  const userDetails = store.userDetails;

  const styles = styling(contextValue?.currentAppTheme!);

  // useEffect(() => {
  //   setImage(selectedImage);
  // },[selectedImage]);

  const handleOnClick = () => {
    if (newName.replace(/\s+/g, ' ').trim().length === 0) {
      triggerToastMessage({
        message: t('messages:enter_name'),
        type: 'warning',
      });
      return;
    }

    if (newPosition.replace(/\s+/g, ' ').trim().length === 0) {
      triggerToastMessage({
        message: t('messages:enter_position'),
        type: 'warning',
      });
      return;
    }

    onClickAddEndorsement(
      {name: newName, position: newPosition, description: newPosition},
      false,
    );
  };

  return (
    <View>
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: moderateScale(5),
        }}>
        <Text style={styles.mainHeading}>{t('common:endorsements')}</Text>
      </View>
      {userDetails !== null &&
        (userDetails?.role === 'ADMIN' ||
          userDetails?.role === 'SUPERADMIN') && (
          <View style={styles.footercomponentStyles}>
            <View style={styles.newNameAddStyles}>
              <Text style={styles.newNameText}>{t('common:new_name')}</Text>
              <View
                style={{
                  flexDirection: 'row',
                  gap: moderateScale(8),
                  alignItems: 'center',
                  paddingHorizontal: moderateScale(12),
                }}>
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    color:
                      Colors[contextValue?.currentAppTheme!].SECONDARY_BLACK,
                    fontSize: moderateScale(15),
                  }}>
                  {t('common:add')}
                </Text>
                <TouchableOpacity
                  onPress={() => handleOnClick()}
                  activeOpacity={0.7}
                  style={styles.iconStyles}>
                  <Feather
                    name="plus"
                    size={moderateScale(24)}
                    color={Colors[contextValue?.currentAppTheme!].TEXT_REVERSE}
                  />
                </TouchableOpacity>
              </View>
            </View>
            <View>
              <BaseTextInput
                value={newName}
                placeholder={t('placeholders:new_name')}
                onChangeText={item => setNewName(item)}
                externelStyle={{
                  borderWidth: 0,
                  borderRadius: 0,
                  elevation: 0,
                  paddingHorizontal: moderateScale(15)
                }}
                onSubmitEditing={() => positionRef.current?.focus()}
              />
              <BaseTextInput
                inputRef={positionRef}
                value={newPosition}
                placeholder={t('placeholders:new_position')}
                keyboardType={'number-pad'}
                externelStyle={{
                  borderWidth: 0,
                  borderRadius: 0,
                  elevation: 0,
                  paddingHorizontal: moderateScale(15)
                }}
                onChangeText={item => setNewPosition(item)}
              />
            </View>

            {/* <BaseTouchableButton
              onPress={onClickSelectImage}
              style={{
                height: moderateScale(50),
                justifyContent: 'center',
                paddingHorizontal: moderateScale(13),
              }}>
              {!image ? (
                <Text
                  style={{
                    fontFamily: Fonts.Medium,
                    fontSize: moderateScale(15),
                    color: Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR,
                  }}>
                  Select Image.....
                </Text>
              ) : (
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: Fonts.Medium,
                    fontSize: moderateScale(15),
                    color: Colors[contextValue?.currentAppTheme!].TEXT,
                  }}>
                  {image?.name!}
                </Text>
              )}
            </BaseTouchableButton> */}
          </View>
        )}
    </View>
  );
};

export default AddEndorsementComponent;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    mainHeading: {
      fontSize: moderateScale(24),
      color: Colors[theme].TEXT,
      fontFamily: Fonts.SemiBold,
      marginBottom: moderateScale(10),
    },
    container: {
      flexGrow: 1,
      padding: moderateScale(15),
    },
    listContainer: {
      backgroundColor: Colors[theme].BACKGROUND,
      height: moderateScale(420),
      width: '100%',
      borderRadius: moderateScale(18),
      overflow: 'hidden',
      borderWidth: moderateScale(0.6),
      borderCurve: 'circular',
      borderColor: Colors[theme].DARK_GREY_COLOR,
      elevation: 1,
      shadowColor: Colors[theme].TEXT,
    },
    titleStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(15),
      alignSelf: 'center',
      color: Colors[theme].TEXT,
      width: '50%',
    },
    descriptionStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(15),
      alignSelf: 'center',
      color: Colors[theme].TEXT,
      width: '50%',
    },
    footercomponentStyles: {
      backgroundColor: Colors[theme].BACKGROUND,
      height: moderateScale(160),
      width: '100%',
      borderRadius: moderateScale(18),
      overflow: 'hidden',
      borderWidth: moderateScale(0.6),
      borderCurve: 'circular',
      borderColor: Colors[theme].GREY,
      elevation: 0.6,
      shadowColor: Colors[theme].TEXT,
      marginBottom: moderateScale(10),
    },
    newNameAddStyles: {
      backgroundColor: '#ade3f0',
      height: '35%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    iconStyles: {
      backgroundColor: '#039dfc',
      width: 30,
      height: 30,
      borderRadius: moderateScale(15),
      alignItems: 'center',
      justifyContent: 'center',
    },
    newNameText: {
      fontSize: moderateScale(16),
      color: Colors[theme].SECONDARY_BLACK,
      fontFamily: Fonts.Medium,
      paddingHorizontal: moderateScale(12),
    },
  });
