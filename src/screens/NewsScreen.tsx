import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
} from "react-native";
import React, { useContext, useState, useEffect, useCallback } from "react";
import BaseLayout from "@components/containers/BaseLayout";
import { Colors, Fonts, moderateScale } from "@utils/theme";
import FastImage from "react-native-fast-image";
import { RootStackNavigationProps, TopTabScreenProps } from "@utils/navigation";
import { useNavigation } from "@react-navigation/native";
import { ThemeContext } from "@context/ThemeContext";
import ScreenLabelTab from "@components/others/ScreenLabelTab";
import ScreenModalLoader from "@components/loaders/ScreenModalLoader";
import { fetchAllNewsApi } from "@services/apis";
import { Logger, generateImageURL } from "@services/index";
import { useTranslation } from "react-i18next";
import { NewsItemType } from "@types";
import TabViewLazyLoader from "@components/loaders/TabViewLazyLoader";
import EmptyListContainer from "@components/containers/EmptyListContainer";
import { EventRegister } from "react-native-event-listeners";
// import DraggableFlatList, {
//   ScaleDecorator,
// } from "react-native-draggable-flatlist";
import DragList from "react-native-draglist";

import { changeOrderNewsApi } from "@services/apis/news";
import { useStore } from "@store/store";

const ROUTE_NAME = "NewsScreen";

const NewsScreen: React.FC<TopTabScreenProps<"NewsScreen">> = () => {
  const navigation = useNavigation<RootStackNavigationProps>();
  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();
  const store = useStore();

  const [news, setNews] = useState<NewsItemType[]>([]);
  const [screenStatus, setScreenStatus] = useState<
    "screen-loading" | "loading" | "error" | "success" | "nothing"
  >("nothing");

  const [refreshing, setRefreshing] = useState(false);

  const styles = styling(contextValue?.currentAppTheme!);

  // fetch news
  const handleFetchNews = useCallback(async () => {
    try {
      setRefreshing(true);
      setScreenStatus("loading");
      const result = (await fetchAllNewsApi()).data;
      setNews(result);
      setScreenStatus("success");
    } catch (error) {
      setScreenStatus("error");
      Logger(`${ROUTE_NAME}-FetchEvents`, error, true);
    } finally {
      setRefreshing(false);
    }
  }, []);

  // listen for external event
  useEffect(() => {
    const listener = EventRegister.addEventListener("fetchNewsDetails", () => {
      handleFetchNews();
    });
    return () => {
      EventRegister.removeEventListener(listener as string);
    };
  }, [handleFetchNews]);

  useEffect(() => {
    handleFetchNews();
  }, [handleFetchNews]);

  const handleChangeOrder = async (data: NewsItemType[]) => {
    try {
      const seqOrders = data.map((ele) => ele.id);
      console.log("seqOrders", seqOrders);

      await changeOrderNewsApi({ id: seqOrders });
      console.log("ORDER CHANGE SUCCESSFULLY");
    } catch (error) {
      Logger(`${ROUTE_NAME}-handleChangeOrder`, error, true);
    }
  };

  if (screenStatus === "loading" && !refreshing) {
    return (
      <BaseLayout>
        <TabViewLazyLoader />
      </BaseLayout>
    );
  }

  const _renderDraggableItem = ({
    item,
    onStartDrag,
    isActive,
  }: {
    item: NewsItemType;
    onStartDrag: () => void;
    isActive: boolean;
  }) => (
    // <ScaleDecorator>
    <TouchableOpacity
      style={styles.listContainer}
      activeOpacity={0.9}
      onLongPress={() => {
        if (
          store.userDetails?.role === "ADMIN" ||
          store.userDetails?.role === "SUPERADMIN"
        ) {
          onStartDrag();
        }
      }}
      disabled={isActive}
      onPress={() =>
        navigation.navigate("NewsDetailsScreen", { newsItem: item })
      }
    >
      <View style={styles.imageContainer}>
        <FastImage
          source={{
            uri: generateImageURL(String(item?.thumbnail!)),
            priority: FastImage.priority.high,
          }}
          style={{ width: "100%", height: "100%" }}
          resizeMode="cover"
        />
      </View>
      <View
        style={{
          flex: 0.38,
          justifyContent: "center",
          gap: moderateScale(8),
          paddingHorizontal: moderateScale(10),
        }}
      >
        <Text numberOfLines={1} style={styles.titleStyle}>
          {item.name}
        </Text>
        <Text numberOfLines={3} style={styles.descriptionStyle}>
          {item.quick_description}
        </Text>
      </View>
    </TouchableOpacity>
    // </ScaleDecorator>
  );

  async function onReordered(fromIndex: number, toIndex: number) {
    const copy = [...news]; // Don't modify react data in-place
    const removed = copy.splice(fromIndex, 1);

    copy.splice(toIndex, 0, removed[0]); // Now insert at the new pos
    setNews(copy);
    handleChangeOrder(copy);
  }

  return (
    <BaseLayout>
      <ScreenLabelTab label={t("common:news")} width={moderateScale(90)} />
      <ScreenModalLoader isVisiable={screenStatus === "screen-loading"} />

      <DragList
        data={news}
        onReordered={onReordered}
        keyExtractor={(_, index) => index.toString()}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        renderItem={_renderDraggableItem}
        ItemSeparatorComponent={() => (
          <View style={{ margin: moderateScale(8) }} />
        )}
        ListEmptyComponent={() => <EmptyListContainer />}
        refreshControl={
          <RefreshControl
            onRefresh={handleFetchNews}
            refreshing={refreshing} // ✅ fixed, no more hardcoded true
          />
        }
      />
    </BaseLayout>
  );
};

export default NewsScreen;

const styling = (theme: "dark" | "light") =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      padding: moderateScale(15),
    },
    listContainer: {
      height: moderateScale(280),
      width: "100%",
      overflow: "hidden",
    },
    titleStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(16),
      textAlign: "left",
      textTransform: "uppercase",
      color: Colors[theme].TEXT,
    },
    descriptionStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(13.5),
      textAlign: "left",
      color: Colors[theme].DARK_GREY_COLOR,
    },
    imageContainer: {
      flex: 0.62,
      backgroundColor: Colors[theme].LIGHT_GREY,
      justifyContent: "center",
      alignItems: "center",
      borderRadius: moderateScale(12),
      overflow: "hidden",
    },
  });
