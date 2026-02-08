import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
  LayoutAnimation,
  Pressable,
  TouchableWithoutFeedback,
  Platform,
  Keyboard
} from 'react-native';
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useContext,
} from 'react';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { generateRandomColor, getEventDetails } from '@services/index';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { ColorPickerIcon } from '@assets/svg';
import ColorPicker from 'react-native-wheel-color-picker';
import BaseButton from '@components/buttons/BaseButton';
import CustomDatePicker from '@components/others/CustomDatePicker';
import { format, addHours } from 'date-fns';
import { ThemeContext } from '@context/ThemeContext';
import { triggerToastMessage } from '@services/index';
import { EventItemType } from '@types';
import { useTranslation } from 'react-i18next';

interface AddEventModalProps {
  isVisiable?: boolean;
  eventToBeUpdated?: EventItemType | null;
  onSubmit?: (e: EventItemType, isUpdate?: boolean) => void;
  onPressBack?: () => void;
}

const RANDOM_COLOR = generateRandomColor();

const AddEventModal: React.FC<AddEventModalProps> = ({
  isVisiable = false,
  eventToBeUpdated,
  onSubmit,
  onPressBack,
}) => {
  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();

  const [isDatePickerOpen, setIsDatePickerOpen] = useState<boolean>(false);
  const [isStartTimePickerOpen, setIsStartTimePickerOpen] = useState<boolean>(false);
  const [isEndTimePickerOpen, setIsEndTimePickerOpen] = useState<boolean>(false);

  const [colorPickerOpen, setColorPickerOpen] = useState<boolean>(false);
  const selectedColor = useRef<string>(RANDOM_COLOR);

  const [eventDate, setEventDate] = useState<Date>(new Date());
  const [eventStartingTime, setEventStartingTime] = useState<Date>(new Date());
  const [eventEndingTime, setEventEndingTime] = useState<Date>(addHours(new Date(), 1));

  const [details, setDetails] = useState<EventItemType>({
    eventId: undefined,
    id: 0,
    name: '',
    description: '',
    location: '',
    color: RANDOM_COLOR,
    date: new Date(),
    starttime: new Date(),
    endtime: new Date(),
  });

  useEffect(() => {
    const BG_COLOR = generateRandomColor();
    selectedColor.current = BG_COLOR;

    if (isVisiable && eventToBeUpdated !== null) {
      setDetails({
        eventId: eventToBeUpdated?.eventId!,
        id: eventToBeUpdated?.id!,
        name: eventToBeUpdated?.name!,
        description: eventToBeUpdated?.description!,
        location: eventToBeUpdated?.location!,
        color: eventToBeUpdated?.color!,
        date: new Date(eventToBeUpdated?.date!),
        starttime: new Date(eventToBeUpdated?.starttime!),
        endtime: new Date(eventToBeUpdated?.endtime!)
      });

      setEventDate(new Date(eventToBeUpdated?.date!));
      setEventStartingTime(new Date(eventToBeUpdated?.starttime!));
      setEventEndingTime(new Date(eventToBeUpdated?.endtime!));

    } else {
      setDetails({
        id: 0,
        name: '',
        description: '',
        location: '',
        color: BG_COLOR,
        date: new Date(),
        starttime: new Date(),
        endtime: new Date(),
        eventId: undefined
      });
    }
  }, [isVisiable, eventToBeUpdated]);

  const onColorChangeComplete = useCallback((e: string) => {
    selectedColor.current = e;
  }, [selectedColor.current]);

  const handleOnClick = useCallback(() => {
    if (details.name.trim().length == 0) {
      triggerToastMessage({
        message: t('messages:enter_event_title'),
        type: 'warning',
      });
      return;
    }

    if (details.description.trim().length == 0) {
      triggerToastMessage({
        message: t('messages:enter_event_description'),
        type: 'warning',
      });
      return;
    }

    if (details.location.trim().length == 0) {
      triggerToastMessage({
        message: t('messages:enter_event_location'),
        type: 'warning',
      });
      return;
    }

    let tempStartTime = new Date(eventDate);
    let tempEndTime = new Date(eventDate);

    tempStartTime.setHours(eventStartingTime.getHours());
    tempStartTime.setMinutes(eventStartingTime.getMinutes());
    tempStartTime.setSeconds(eventStartingTime.getSeconds());

    tempEndTime.setHours(eventEndingTime.getHours());
    tempEndTime.setMinutes(eventEndingTime.getMinutes());
    tempEndTime.setSeconds(eventEndingTime.getSeconds());

    onSubmit &&
      onSubmit(
        {
          eventId: details.eventId,
          id: details.eventId || details.id,
          name: details.name,
          description: details.description,
          location: details.location,
          color: details.color,
          date: eventDate,
          starttime: tempStartTime,
          endtime: tempEndTime,
        },
        eventToBeUpdated !== null,
      );
  }, [
    details,
    eventDate,
    selectedColor.current,
    eventEndingTime,
    eventStartingTime,
  ]);

  const styles = styling(contextValue?.currentAppTheme!);

  return (
    <Modal transparent={true} onRequestClose={onPressBack} visible={isVisiable} animationType={'slide'}>
      <Pressable onPress={onPressBack} style={styles.modalContainer}>
        <Pressable style={[styles.boxContainer, { backgroundColor: details.color }]}>
          <View
            style={{
              flex: 0.85,
              justifyContent: 'space-evenly',
              alignItems: 'stretch',
              gap: Platform.select({
                android: moderateScale(0),
                ios: moderateScale(15)
              })
            }}>
            <View>
              <TextInput
                value={details.name}
                placeholder={t('placeholders:enter_title')}
                placeholderTextColor={
                  Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR
                }
                style={[styles.inputStyle, { fontSize: moderateScale(16.5) }]}
                onChangeText={e => {
                  details['name'] = e;
                  setDetails({ ...details });
                }}
              />
            </View>
            <View>
              <TextInput
                value={details.description}
                placeholderTextColor={
                  Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR
                }
                placeholder={t('placeholders:enter_description')}
                style={[styles.inputStyle]}
                onChangeText={e => {
                  details['description'] = e;
                  setDetails({ ...details });
                }}
              />
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: moderateScale(13),
              }}>
              <BaseTouchableButton
                onPress={() => setIsDatePickerOpen(true)}
                style={styles.textContainer}>
                <Text
                  style={[
                    styles.inputStyle,
                    { fontSize: moderateScale(15.5), fontFamily: Fonts.Medium },
                  ]}>
                  {eventDate ? format(eventDate, 'dd MMMM yyyy') : ''}
                </Text>
              </BaseTouchableButton>
              <BaseTouchableButton
                onPress={() => setIsStartTimePickerOpen(true)}
                style={styles.textContainer}>
                <Text
                  style={[
                    styles.inputStyle,
                    { fontSize: moderateScale(15.5), fontFamily: Fonts.Medium },
                  ]}>
                  {format(eventStartingTime, 'hh:mm a')}
                </Text>
              </BaseTouchableButton>
              <BaseTouchableButton
                onPress={() => setIsEndTimePickerOpen(true)}
                style={styles.textContainer}>
                <Text
                  style={[
                    styles.inputStyle,
                    { fontSize: moderateScale(15.5), fontFamily: Fonts.Medium },
                  ]}>
                  {format(eventEndingTime, 'hh:mm a')}
                </Text>
              </BaseTouchableButton>
            </View>
            <View>
              <TextInput
                value={details.location!}
                placeholderTextColor={
                  Colors[contextValue?.currentAppTheme!].DARK_GREY_COLOR
                }
                placeholder={t('placeholders:entet_location')}
                style={[styles.inputStyle]}
                onChangeText={e => {
                  details['location'] = e;
                  setDetails({ ...details });
                }}
              />
            </View>
          </View>
          <View
            style={{
              flex: 0.15,
              justifyContent: 'space-between',
              alignItems: 'flex-end',
            }}>
            <BaseTouchableButton onPress={handleOnClick}>
              <Text
                style={{
                  fontFamily: Fonts.SemiBold,
                  fontSize: moderateScale(16.5),
                  color: Colors[contextValue?.currentAppTheme!].TEXT,
                }}>
                Done
              </Text>
            </BaseTouchableButton>

            <BaseTouchableButton
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
                Keyboard.dismiss();
                setColorPickerOpen(true);
              }}>
              <ColorPickerIcon />
            </BaseTouchableButton>
          </View>
        </Pressable>
      </Pressable>

      <CustomDatePicker
        mode={'date'}
        textColor={Colors[contextValue?.currentAppTheme!].TEXT}
        open={isDatePickerOpen}
        minimumDate={new Date()}
        theme={contextValue?.currentAppTheme!}
        date={eventDate}
        onConfirm={(date: Date) => {
          setIsDatePickerOpen(false);
          setEventDate(date);
        }}
        onCancel={() => {
          setIsDatePickerOpen(false);
        }}
      />

      {/* START TIME PICKER  */}
      <CustomDatePicker
        mode={'time'}
        textColor={Colors[contextValue?.currentAppTheme!].TEXT}
        open={isStartTimePickerOpen}
        theme={contextValue?.currentAppTheme!}
        date={eventStartingTime}
        onConfirm={(date: Date) => {
          setIsStartTimePickerOpen(false);
          setEventStartingTime(date);
          setEventEndingTime(addHours(date, 1));
        }}
        onCancel={() => {
          setIsStartTimePickerOpen(false);
        }}
      />

      {/* END TIME PICKER  */}
      <CustomDatePicker
        mode={'time'}
        textColor={Colors[contextValue?.currentAppTheme!].TEXT}
        open={isEndTimePickerOpen}
        theme={contextValue?.currentAppTheme!}
        date={eventEndingTime}
        onConfirm={(date: Date) => {
          setIsEndTimePickerOpen(false);
          setEventEndingTime(date);
        }}
        onCancel={() => {
          setIsEndTimePickerOpen(false);
        }}
      />

      {colorPickerOpen && (
        <View style={styles.colorOuterContainerStyle}>
          <View style={styles.colorContainerStyle}>
            <ColorPicker
              color={details.color}
              swatchesOnly={false}
              onColorChangeComplete={onColorChangeComplete}
              thumbSize={40}
              sliderSize={40}
              noSnap={true}
              row={false}
            />
          </View>

          <BaseButton
            label="Select Color"
            onPress={() => {
              setDetails(prev => ({
                ...prev,
                color: selectedColor.current,
              }));
              LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
              setColorPickerOpen(false);
            }}
            externalLabelStyle={{ color: Colors.dark.WHITE }}
            style={{
              backgroundColor:
                Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
              width: '90%',
              marginTop: moderateScale(50),
            }}
          />
        </View>
      )}
    </Modal>
  );
};

export default AddEventModal;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    modalContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.3)',
    },
    boxContainer: {
      width: '92%',
      borderRadius: moderateScale(18),
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: Colors[theme].BORDER,
      elevation: 0,
      flexDirection: 'row',
      alignItems: 'stretch',
      padding: moderateScale(12),
    },
    inputStyle: {
      fontFamily: Fonts.SemiBold,
      color: Colors[theme].TEXT,
      width: '100%',
      fontSize: moderateScale(14),
    },
    colorContainerStyle: {
      width: '80%',
      height: '80%',
    },
    colorOuterContainerStyle: {
      flex: 1,
      position: 'absolute',
      width: '100%',
      height: '100%',
      backgroundColor: Colors[theme].BACKGROUND,
      alignItems: 'center',
    },
    textContainer: {
      backgroundColor:
        theme === 'light' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
      paddingHorizontal: moderateScale(8),
      paddingVertical: moderateScale(2.5),
      borderRadius: moderateScale(4),
    },
  });
