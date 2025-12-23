import React, { useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const SWIPE_LIMIT = width * 0.4;

const INITIAL_DATA = [
  { id: '1', title: 'CARD 1', color: '#6366F1' },
  { id: '2', title: 'CARD 2', color: '#22C55E' },
  { id: '3', title: 'CARD 3', color: '#F97316' },
  { id: '4', title: 'CARD 4', color: '#EF4444' },
];

const TinderLoop = () => {
  const [data, setData] = useState(INITIAL_DATA);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const handleLoop = () => {
    setData((prev) => {
      const first = prev[0];
      return [...prev.slice(1), first];
    });

    translateX.value = 0;
    translateY.value = 0;
  };

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
    })
    .onEnd((e) => {
      if (Math.abs(e.translationX) > SWIPE_LIMIT) {
        translateX.value = withTiming(
          e.translationX > 0 ? width : -width,
          { duration: 280, easing: Easing.out(Easing.ease) },
          () => runOnJS(handleLoop)()
        );
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-width, 0, width],
      [-12, 0, 12]
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const yesOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [40, 120], [0, 1], 'clamp'),
  }));

  const noOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-120, -40], [1, 0], 'clamp'),
  }));

  return (
    <View style={styles.container}>
      {data.map((item, index) => {
        const isFirst = index === 0;

        // Tumpukan tangga
        const scale = 1 - index * 0.06;
        const translateYOffset = index * 20;
        const translateXOffset = index * 8;
        const opacity = 1 - index * 0.15;

        return (
          <GestureDetector
            key={item.id}
            gesture={isFirst ? panGesture : Gesture.Pan().enabled(false)}
          >
            <Animated.View
              pointerEvents={isFirst ? 'auto' : 'none'}
              style={[
                styles.card,
                {
                  backgroundColor: item.color,
                  zIndex: data.length - index, // kartu depan di atas
                  opacity,
                  transform: isFirst
                    ? []
                    : [
                        { translateX: translateXOffset },
                        { translateY: translateYOffset },
                        { scale },
                      ],
                },
                isFirst && animatedStyle,
              ]}
            >
              {isFirst && (
                <>
                  <Animated.View
                    style={[styles.label, styles.yesLabel, yesOpacity]}
                  >
                    <Text style={styles.labelText}>YES</Text>
                  </Animated.View>

                  <Animated.View
                    style={[styles.label, styles.noLabel, noOpacity]}
                  >
                    <Text style={styles.labelText}>NO</Text>
                  </Animated.View>
                </>
              )}

              <Text style={styles.text}>{item.title}</Text>
            </Animated.View>
          </GestureDetector>
        );
      })}
    </View>
  );
};

export default TinderLoop;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  card: {
    width: width - 40,
    height: 250,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 120,
    position: 'absolute',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  text: {
    color: '#FFF',
    fontSize: 26,
    fontWeight: 'bold',
  },
  label: {
    position: 'absolute',
    top: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 3,
    borderRadius: 8,
  },
  yesLabel: {
    left: 20,
    borderColor: '#4ADE80',
    transform: [{ rotate: '-15deg' }],
  },
  noLabel: {
    right: 20,
    borderColor: '#F87171',
    transform: [{ rotate: '15deg' }],
  },
  labelText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
