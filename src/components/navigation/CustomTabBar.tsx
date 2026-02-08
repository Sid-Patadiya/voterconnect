import {
  View,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  NativeScrollEvent,
} from 'react-native';
import React, {
  useContext,
  useRef,
  useCallback,
  useEffect,
} from 'react';
import {MaterialTopTabBarProps} from '@react-navigation/material-top-tabs';
import {Colors, DEVICE_WIDTH, moderateScale} from '@utils/theme';
import {ThemeContext} from '@context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';

const TAB_ITEM_WIDTH = Math.round(DEVICE_WIDTH / 5);
const routes = [
  'EventCalendarScreen',
  'StancesScreen',
  'NewsScreen',
  'ProfileScreen',
  'ChatScreen',
  'PaymentScreen',
  'EndorsementsScreen',
];

const CustomTabBar: React.FC<MaterialTopTabBarProps> = ({
  state,
  descriptors,
  navigation,
  position,
  ...rest
}: MaterialTopTabBarProps) => {
  const contextValue = useContext(ThemeContext);
  const styles = styling(contextValue?.currentAppTheme!);
  const tabScrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  console.log("isFocusedisFocused",isFocused)

  useEffect(() => {
    (() => {
      // console.log('ONCLIE IND', 82 * state.index);
      tabScrollViewRef.current?.scrollTo({
        x: TAB_ITEM_WIDTH * state.index,
        y: 0,
        animated: false,
      });
    })();
  }, [state.index]);

  const handleOnScroll = useCallback(
    ({nativeEvent}: {nativeEvent: NativeScrollEvent}) => {
      // if(!isFocused) return;
      let currentIndex = Math.round(
        Math.ceil(nativeEvent.contentOffset.x) / TAB_ITEM_WIDTH,
      );
      const currentRoute = state.routes[currentIndex];
      if(currentRoute?.name){
        navigation.navigate(currentRoute?.name, currentRoute?.params);
      }
    },
    [],
  );

  return (
    <View style={[styles.container,{height: moderateScale(70+insets.bottom),paddingBottom:insets.bottom}]}>
      <ScrollView
        {...rest}
        ref={tabScrollViewRef}
        horizontal={true}
        bounces={false}
        alwaysBounceHorizontal={false}
        overScrollMode={'never'}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.innerContainer}
        onScrollEndDrag={handleOnScroll}
        scrollEventThrottle={16}
        style={{height: '100%'}}>
        <View style={[styles.tabContainer, {width: TAB_ITEM_WIDTH * 2}]} />
        {state.routes.map((route, index) => {
          const {options} = descriptors[route.key];

          const Icon = options.tabBarIcon;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            console.log('LEKEKEK', route.key);
          };

          return (
            <TouchableOpacity
              activeOpacity={0.65}
              role={'button'}
              accessibilityRole="button"
              accessibilityState={isFocused ? {selected: true} : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={[styles.tabContainer, {width: TAB_ITEM_WIDTH}]}
              key={`${index}`}>
              <Icon
                color={
                  isFocused
                    ? Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR
                    : Colors[contextValue?.currentAppTheme!].GREY
                }
              />
            </TouchableOpacity>
          );
        })}
        <View style={[styles.tabContainer, {width: TAB_ITEM_WIDTH * 2}]} />
      </ScrollView>
    </View>
  );
};

export default CustomTabBar;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    container: {
      width: DEVICE_WIDTH,
      backgroundColor: Colors[theme].BACKGROUND,
      borderTopWidth: 0.6,
      borderColor: Colors[theme].BORDER,
    },
    innerContainer: {
      flexGrow: 1,
      backgroundColor: Colors[theme].BACKGROUND,
    },
    tabContainer: {
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center'
    },
  });
