import React, { useRef } from 'react';
import { Text, StyleSheet, ActivityIndicator, Animated, Pressable } from 'react-native';
import { useTheme } from '../hooks/useTheme';

export const CustomButton = ({ 
  title, 
  onPress, 
  loading = false, 
  variant = 'primary', 
  style, 
  textStyle,
  disabled = false 
}) => {
  const { theme } = useTheme();
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (disabled || loading) return;
    Animated.spring(scaleValue, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
      bounciness: 0
    }).start();
  };

  const handlePressOut = () => {
    if (disabled || loading) return;
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4
    }).start();
  };

  const getButtonStyles = () => {
    if (variant === 'secondary') {
      return {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: theme.colors.primary,
      };
    }
    if (variant === 'danger') {
      return {
        backgroundColor: theme.colors.danger,
      };
    }
    if (variant === 'outline-danger') {
      return {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: theme.colors.danger,
      };
    }
    return {
      backgroundColor: theme.colors.primary,
    };
  };

  const getTextColor = () => {
    if (variant === 'secondary') {
      return theme.colors.primary;
    }
    if (variant === 'outline-danger') {
      return theme.colors.danger;
    }
    return theme.colors.white;
  };

  const buttonStyle = getButtonStyles();
  const textColor = getTextColor();

  return (
    <Animated.View style={[{ transform: [{ scale: scaleValue }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={[
          styles.button, 
          buttonStyle,
          (disabled || loading) && styles.disabled
        ]}
      >
        {loading ? (
          <ActivityIndicator color={textColor} size="small" />
        ) : (
          <Text style={[styles.text, { color: textColor }, textStyle]}>
            {title}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    width: '100%',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.6,
  }
});
export default CustomButton;
