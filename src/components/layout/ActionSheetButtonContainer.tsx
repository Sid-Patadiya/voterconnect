import { StyleSheet, Text, View } from 'react-native';
import React, { memo, useContext } from 'react';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';
import { useTranslation } from 'react-i18next';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface ActionSheetButtonContainerProps {
  onClickEdit: () => void;
  onClickDelete: () => void;
  onClickCancel: () => void;
  onClickPin?: () => void;
  title: string;
  positiveLabel: string;
  negativeLabel: string;
  isEvent?: boolean;
}

const ActionSheetButtonContainer: React.FC<ActionSheetButtonContainerProps> = ({
  onClickCancel,
  onClickDelete,
  onClickEdit,
  onClickPin,
  title,
  positiveLabel,
  negativeLabel,
  isEvent
}) => {
  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();

  return (
    <View style={{ gap: moderateScale(10), width: '100%' }}>
      <View
        style={{
          backgroundColor: Colors[contextValue?.currentAppTheme!].WHITE,
          borderRadius: moderateScale(15),
          overflow: 'hidden',
          width: '100%'
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            height: moderateScale(50),
          }}>
          <Text
            style={{
              fontFamily: Fonts.Medium,
              fontSize: moderateScale(14),
              color: Colors[contextValue?.currentAppTheme!].SECONDARY_BLACK,
            }}>
            {title}
          </Text>
        </View>
        <BaseTouchableButton
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            height: moderateScale(50),
          }}
          onPress={onClickEdit}>
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}>
            <Text
              style={{
                fontFamily: Fonts.Medium,
                fontSize: moderateScale(18),
                color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
              }}>
              {positiveLabel}
            </Text>
          </View>
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              right: moderateScale(18),
            }}>
            <MaterialCommunityIcons
              size={moderateScale(24)}
              color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
              name="circle-edit-outline"
            />
          </View>
        </BaseTouchableButton>
        <View
          style={{
            height: StyleSheet.hairlineWidth + 0.2,
            backgroundColor: Colors[contextValue?.currentAppTheme!].GREY,
          }}
        />
        {
          isEvent && (
            <>
              <BaseTouchableButton
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  height: moderateScale(50),
                }}
                onPress={onClickPin}>
                <View
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    flex: 1,
                  }}>
                  <Text
                    style={{
                      fontFamily: Fonts.Medium,
                      fontSize: moderateScale(18),
                      color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
                    }}>
                    {t('common:pin')}
                  </Text>
                </View>
                <View
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'absolute',
                    right: moderateScale(18),
                  }}>
                  <MaterialCommunityIcons
                    size={moderateScale(24)}
                    color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
                    name="pin-outline"
                  />
                </View>
              </BaseTouchableButton>
              <View
                style={{
                  height: StyleSheet.hairlineWidth + 0.2,
                  backgroundColor: Colors[contextValue?.currentAppTheme!].GREY,
                }}
              />
            </>
          )
        }
        <BaseTouchableButton
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            height: moderateScale(50),
          }}
          onPress={onClickDelete}>
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}>
            <Text
              style={{
                fontFamily: Fonts.Medium,
                fontSize: moderateScale(18),
                color: Colors[contextValue?.currentAppTheme!].RED,
              }}>
              {negativeLabel}
            </Text>
          </View>
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              position: 'absolute',
              right: moderateScale(18),
            }}>
            <MaterialCommunityIcons
              size={moderateScale(24)}
              color={Colors[contextValue?.currentAppTheme!].RED}
              name="trash-can-outline"
            />
          </View>
        </BaseTouchableButton>
      </View>

      <View
        style={{
          backgroundColor: Colors[contextValue?.currentAppTheme!].WHITE,
          borderRadius: moderateScale(15),
          overflow: 'hidden',
        }}>
        <BaseTouchableButton
          onPress={onClickCancel}
          style={{
            height: moderateScale(50),
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text
            style={{
              fontFamily: Fonts.Medium,
              fontSize: moderateScale(18),
              color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
            }}>
            {t('common:cancel')}
          </Text>
        </BaseTouchableButton>
      </View>
    </View>
  );
};

export default memo(ActionSheetButtonContainer);