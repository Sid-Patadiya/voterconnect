import {
  Alert,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import React, {
  useCallback,
  useState,
  useRef,
  useContext,
  useEffect,
  useMemo,
} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import Feather from 'react-native-vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import AddEventModal from '@components/layout/AddEventModal';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';
import { ThemeContext } from '@context/ThemeContext';
import ScreenLabelTab from '@components/others/ScreenLabelTab';
import { TopTabScreenProps } from '@utils/navigation';
import {
  createEventApi,
  createPinnedEventApi,
  deleteEventApi,
  deletePinnedEventApi,
  fetchAllEventsApi,
  fetchAllPinnedEventsApi,
  updateEventApi,
} from '@services/apis';
import { Logger, displayErrorMessage, getEventDetails } from '@services/index';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';
import ActionSheetButtonContainer from '@components/layout/ActionSheetButtonContainer';
import { EventItemType } from '@types';
import { useStore } from '@store/store';
import { format } from 'date-fns';
import UnauthEventCalendarContainer from '@components/containers/UnauthEventCalendarContainer';

const ROUTE_NAME = 'EventCalendarScreen';

const EventCalendarScreen: React.FC<
  TopTabScreenProps<'EventCalendarScreen'>
> = ({ }) => {

  const [isPinnedEvent, setIsPinnedEvent] = useState<boolean>(false);
  const [pinnedEvents, setPinnedEvents] = useState<EventItemType[]>([]);
  const [eventList, setEventList] = useState<EventItemType[]>([]);
  const [newEventModalVisiable, setNewEventModalVisiable] = useState<boolean>(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItemType | null>(
    null,
  );
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');

  const actionSheetRef = useRef<ActionSheetRef>(null);

  const store = useStore();
  const { t } = useTranslation();

  const contextValue = useContext(ThemeContext);
  const styles = styling(contextValue?.currentAppTheme!);
  const userDetails = store.userDetails;


  useEffect(() => {
    userDetails !== null && handleFetchEvents();
  }, [userDetails]);

  const handleFetchEvents = async () => {
    try {
      setScreenStatus('loading');
      const result: EventItemType[] = (await fetchAllEventsApi()).data;
      const pinEventResult: EventItemType[] = (await fetchAllPinnedEventsApi()).data;

      setPinnedEvents(pinEventResult)
      setEventList(result);
      setScreenStatus('success');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-FetchEvents`, error, true);
    }
  };

  const onSubmitDetails = useCallback(
    (e: EventItemType, isUpdate?: boolean) => {
      console.log('ON Submit Details', isUpdate, e);

      isUpdate ? handleEventUpdate(e) : handleAddEvent(e);
    },
    [eventList],
  );

  const handleAddEvent = async (e: EventItemType) => {
    try {
      setScreenStatus('screen-loading');


      const BODY = {
        name: e.name,
        description: e.description,
        date: e.date,
        starttime: e.starttime,
        endtime: e.endtime,
        location: e.location,
        color: e.color,
      };

      const result = (await createEventApi(BODY)).data;

      handleFetchEvents()
      setScreenStatus('nothing');
      setNewEventModalVisiable(false);
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-onSubmitDetails`, JSON.stringify(error), true);
      displayErrorMessage(error);
    }
  };

  const handleCreatePinEvent = async () => {
    try {
      setScreenStatus('screen-loading');

      const result = (await createPinnedEventApi(selectedEvent?.id!)).data;

      setPinnedEvents(prev => [{ ...selectedEvent!, id: result?.id || selectedEvent?.id }, ...prev]);
      setScreenStatus('nothing');
      setNewEventModalVisiable(false);
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-onSubmitDetails`, JSON.stringify(error), true);
      displayErrorMessage(error);
    }
  };

  const handlePinEventDelete = async (callback: Function) => {
    try {
      setScreenStatus('screen-loading');

      console.log("selectedEvent", selectedEvent)

      const result = (await deletePinnedEventApi(selectedEvent?.id!)).data;

      setEventList(
        eventList.filter((ele: EventItemType) => ele.id !== selectedEvent?.id),
      );
      setPinnedEvents(
        pinnedEvents.filter((ele: EventItemType) => ele.id !== selectedEvent?.id),
      );

      Logger(`${ROUTE_NAME}-handleEventDelete`, result);
      callback();
      setSelectedEvent(null);
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      displayErrorMessage(error);
      Logger(`${ROUTE_NAME}-handleEventDelete`, error, true);
    }
  };

  const handleEventDelete = async (callback: Function) => {
    try {
      setScreenStatus('screen-loading');

      console.log("selectedEvent", selectedEvent)

      const result = (await deleteEventApi(selectedEvent?.id!)).data;

      setEventList(
        eventList.filter((ele: EventItemType) => ele.id !== selectedEvent?.id),
      );
      setPinnedEvents(
        pinnedEvents.filter((ele: EventItemType) => ele.id !== selectedEvent?.id),
      );

      Logger(`${ROUTE_NAME}-handleEventDelete`, result);
      callback();
      setSelectedEvent(null);
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      displayErrorMessage(error);
      Logger(`${ROUTE_NAME}-handleEventDelete`, error, true);
    }
  };

  const handleEventUpdate = async (e: EventItemType) => {
    try {
      setScreenStatus('screen-loading');

      // const BODY = new FormData();

      // BODY.append('name', e.name);
      // BODY.append('description', e.description);
      // BODY.append('date', e.date);
      // BODY.append('starttime', e.starttime);
      // BODY.append('endtime', e.endtime);
      // BODY.append('location', e.location);
      // BODY.append('color', e.color);

      const BODY = {
        name: e.name,
        description: e.description,
        date: e.date,
        starttime: e.starttime,
        endtime: e.endtime,
        location: e.location,
        color: e.color,
      };

      const result = (await updateEventApi(e?.id!, BODY)).data;

      // console.log("RESSSSS", result, e.id)
      // const UPDATED_EVENTS = eventList.map(ele => (ele.id === e?.id!) ? result : ele);
      // setEventList([...UPDATED_EVENTS]);

      handleFetchEvents();
      setNewEventModalVisiable(false);
      setSelectedEvent(null);
      setScreenStatus('nothing');
      // handleFetchEvents();
    } catch (error) {
      setScreenStatus('error');
      displayErrorMessage(error);
      Logger(`${ROUTE_NAME}-handleEventUpdate`, error, true);
    }
  };

  const handleAddCalendar = useCallback(() => {
    Alert.alert(
      t('common:add_an_event'),
      t('common:add_event_warning'),
      [
        {
          text: t('common:cancel'),
          onPress: () => console.log('Cancel Pressed'),
          style: 'cancel',
        },
        {
          text: t('common:confirm'),
          onPress: () => setNewEventModalVisiable(true),
        },
      ],
      {
        cancelable: true,
      },
    );
  }, []);

  const ListEventContainer = useCallback(
    ({ item, index, isPinned }: { item: EventItemType; index: number; isPinned: boolean }) => {
      return (
        <TouchableOpacity
          style={[styles.listContainerStyle, { backgroundColor: item.color }]}
          activeOpacity={0.85}
          accessibilityRole={'tab'}
          accessible={true}
          role={'tab'}
          disabled={
            userDetails?.role !== 'ADMIN' && userDetails?.role !== 'SUPERADMIN'
          }
          onPress={() => {
            toggleActionSheet();
            setSelectedEvent(item);
            setIsPinnedEvent(isPinned);
          }}>
          <View>
            <Text
              numberOfLines={1}
              style={[styles.textStyle, { fontSize: moderateScale(20) }]}>
              {item.name}
            </Text>
          </View>
          <View>
            <Text
              numberOfLines={1}
              style={[
                styles.textStyle,
                { fontSize: moderateScale(16), fontFamily: Fonts.Medium },
              ]}>
              {item.description}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: moderateScale(13),
            }}>
            <View style={styles.textContainer}>
              <Text
                style={[
                  styles.textStyle,
                  { fontSize: moderateScale(15.5), fontFamily: Fonts.Medium },
                ]}>
                {item?.date ? format(new Date(item.date), 'dd MMMM yyyy') : ''}
              </Text>
            </View>
            <View style={styles.textContainer}>
              <Text
                style={[
                  styles.textStyle,
                  {
                    fontSize: moderateScale(15.5),
                    fontFamily: Fonts.Medium,
                    textTransform: 'uppercase',
                  },
                ]}>
                {item?.starttime ? format(item.starttime, 'hh:mm a') : ''}
              </Text>
            </View>
            <View style={styles.textContainer}>
              <Text
                style={[
                  styles.textStyle,
                  {
                    fontSize: moderateScale(15.5),
                    fontFamily: Fonts.Medium,
                    textTransform: 'uppercase',
                  },
                ]}>
                {item?.endtime ? format(item.endtime, 'hh:mm a') : ''}
              </Text>
            </View>
          </View>
          <View>
            <Text
              numberOfLines={2}
              style={[
                styles.textStyle,
                { fontSize: moderateScale(14.5), fontFamily: Fonts.Regular },
              ]}>
              {item?.location}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [eventList, styles, userDetails],
  );

  const listEmptyComponent = useCallback(() => {
    return (
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
          {(userDetails?.role === 'ADMIN' ||
            userDetails?.role === 'SUPERADMIN') && (
              <BaseTouchableButton
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: moderateScale(10),
                }}
                onPress={handleAddCalendar}>
                <Feather
                  name="plus"
                  size={moderateScale(30)}
                  color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
                />
              </BaseTouchableButton>
            )}
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text
            style={{
              fontFamily: Fonts.SemiBold,
              fontSize: moderateScale(16),
              color: Colors[contextValue?.currentAppTheme!].GREY,
            }}>
            {t('common:add_upcoming_event')}
          </Text>
        </View>
      </View>
    );
  }, [contextValue?.currentAppTheme!, userDetails]);

  const handleOnPressBack = useCallback(() => {
    setSelectedEvent(null);
    setNewEventModalVisiable(false);
  }, []);

  const filteredEvents = useMemo(() => {

    const currentDate = new Date();

    let pastEvents = [];
    let futureEvents = [];

    futureEvents = eventList.filter((ele: any) => new Date(ele?.date) >= currentDate);
    pastEvents = eventList.filter((ele: any) => new Date(ele?.date) < currentDate);

    return {
      pastEvents,
      futureEvents
    }
  }, [eventList]);

  const toggleActionSheet = () =>
    actionSheetRef.current?.isOpen()
      ? actionSheetRef.current?.hide()
      : actionSheetRef.current?.show();

  if (userDetails === null) {
    return <UnauthEventCalendarContainer />;
  }

  return (
    <BaseLayout>
      <ScreenLabelTab
        label={t('common:event_calendar')}
        width={moderateScale(158)}
      />
      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      {screenStatus === 'loading' ? (
        <BaseLayout>
          <TabViewLazyLoader />
        </BaseLayout>
      ) : (
        <View
          style={{
            flex: 1,
            paddingHorizontal: moderateScale(13),
            backgroundColor: Colors[contextValue?.currentAppTheme!].BACKGROUND,
          }}>
          <View style={{ flexGrow: 1, flex: 1 }}>

            {
              (eventList.length === 0 && pinnedEvents.length === 0) ?
                listEmptyComponent()
                :
                <View style={{ flex: 1 }}>
                  <ScrollView
                    contentContainerStyle={{ flexGrow: 1, gap: moderateScale(5), paddingVertical: moderateScale(20) }}
                    showsVerticalScrollIndicator={false}
                    overScrollMode={'never'}
                    refreshControl={
                      <RefreshControl
                        refreshing={false}
                        onRefresh={() => handleFetchEvents()}
                      />
                    }
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
                      {(userDetails?.role === 'ADMIN' ||
                        userDetails?.role === 'SUPERADMIN') && (
                          <BaseTouchableButton
                            style={{
                              alignItems: 'center',
                              justifyContent: 'center',
                              paddingHorizontal: moderateScale(10),
                            }}
                            onPress={handleAddCalendar}>
                            <Feather
                              name="plus"
                              size={moderateScale(30)}
                              color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR}
                            />
                          </BaseTouchableButton>
                        )}
                    </View>
                    <View style={{gap: moderateScale(20)}}>
                      {(pinnedEvents?.length > 0) && (<View style={{ gap: moderateScale(13) }}>
                        <View style={styles.headContainer}>
                          <Text style={styles.headLabelStyle}>
                            {t('common:pinned_events')} :
                          </Text>
                        </View>
                        <View style={{ gap: moderateScale(10) }}>
                          {
                            pinnedEvents.map((item, index) => {
                              return (
                                <ListEventContainer
                                  key={`${index}`}
                                  item={item}
                                  index={index}
                                  isPinned={true}
                                />
                              )
                            })
                          }
                        </View>
                      </View>)}

                      {(filteredEvents?.futureEvents?.length > 0) && (<View style={{ gap: moderateScale(13) }}>
                        <View style={styles.headContainer}>
                          <Text style={styles.headLabelStyle}>
                            {t('common:upcoming_events')} :
                          </Text>
                        </View>
                        <View style={{ gap: moderateScale(10) }}>
                          {
                            (filteredEvents?.futureEvents || [])
                              .map((item, index) => {
                                return (
                                  <ListEventContainer
                                    key={`${index}`}
                                    item={item}
                                    index={index}
                                    isPinned={false}
                                  />
                                )
                              })
                          }
                        </View>
                      </View>)}

                      {(filteredEvents?.pastEvents?.length > 0) && (<View style={{ gap: moderateScale(13) }}>
                        <Text style={[styles.headLabelStyle, { textAlign: 'left', alignSelf: 'flex-start' }]}>{t('common:past_events')} :</Text>
                        <View style={{ gap: moderateScale(10) }}>
                          {
                            (filteredEvents?.pastEvents || [])
                              .map((item, index) => {
                                return (
                                  <ListEventContainer
                                    key={`${index}`}
                                    item={item}
                                    index={index}
                                    isPinned={false}
                                  />
                                )
                              })
                          }
                        </View>
                      </View>)}
                    </View>
                  </ScrollView>
                </View>
            }
          </View>
        </View>
      )}

      <AddEventModal
        isVisiable={newEventModalVisiable}
        eventToBeUpdated={selectedEvent!}
        onSubmit={onSubmitDetails}
        onPressBack={handleOnPressBack}
      />

      <ActionSheet
        containerStyle={{ backgroundColor: 'transparent', paddingHorizontal: moderateScale(15) }}
        ref={actionSheetRef}
        closeOnPressBack={false}
        closeOnTouchBackdrop={false}
        elevation={0}>
        <View style={styles.sheetContainer}>
          <ActionSheetButtonContainer
            isEvent={!isPinnedEvent}
            onClickDelete={() => {

              if (isPinnedEvent) {
                handlePinEventDelete(() => {
                  setSelectedEvent(null);
                  toggleActionSheet();
                })
              } else {
                handleEventDelete(() => {
                  setSelectedEvent(null);
                  toggleActionSheet();
                });
              }
            }}
            onClickEdit={() => {
              toggleActionSheet();
              setTimeout(() => {
                setNewEventModalVisiable(true);
              }, 1000)
            }}
            onClickPin={() => {
              toggleActionSheet();
              setTimeout(() => {
                handleCreatePinEvent()
              }, 1000)
            }}
            onClickCancel={() => {
              setSelectedEvent(null);
              toggleActionSheet();
            }}
            title={t('common:event_options')}
            positiveLabel={t('common:edit')}
            negativeLabel={t('common:delete')}
          />
        </View>
      </ActionSheet>
    </BaseLayout>
  );
};

export default EventCalendarScreen;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    headContainer: {
      backgroundColor: Colors[theme].BACKGROUND,
      flexDirection: 'row',
      alignItems: 'stretch',
      justifyContent: 'space-between',
    },
    headLabelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(17),
      color: Colors[theme].TEXT,
      textAlign: 'left',
      alignSelf: 'center',
    },
    listContainerStyle: {
      width: '100%',
      borderRadius: moderateScale(18),
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: Colors[theme].TEXT,
      elevation: 0,
      paddingVertical: moderateScale(10),
      paddingHorizontal: moderateScale(13),
      gap: moderateScale(8),
    },
    textStyle: {
      fontFamily: Fonts.SemiBold,
      color: Colors[theme].TEXT_REVERSE,
      width: '100%',
      flexGrow: 1,
      fontSize: moderateScale(15),
      textTransform: 'capitalize',
      textAlign: 'left',
    },
    textContainer: {
      backgroundColor: 'rgba(255,255,255,0.1)',
      paddingHorizontal: moderateScale(8),
      paddingVertical: moderateScale(2.5),
      borderRadius: moderateScale(4),
    },
    sheetContainer: {
      width: '100%',
      gap: moderateScale(10),
      paddingBottom: moderateScale(15),
    },
  });
