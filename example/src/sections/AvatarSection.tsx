import { Avatar, AvatarGroup, Box, Card, Text } from 'rn-neo';
import { StyleSheet } from 'react-native';

const icon = require('../../assets/icon.png');

const TEAM = [
  'Maya Iyer',
  'Tom Becker',
  'Ines Duarte',
  'Kofi Mensah',
  'Lena Vogt',
  'Sam Ortiz',
];

const TINTS = ['secondary', 'primary', '#c4b5fd', '#fda4af'];

export default function AvatarSection() {
  return (
    <>
      <Card style={styles.row}>
        <Avatar name="Maya Iyer" size="lg" shadow shadowSize="sm" />
        <Box style={styles.fill}>
          <Text color="onSurface" fontSize="lg" fontWeight="bold">
            Maya Iyer
          </Text>
          <Text color="onSurface">Design lead, Bengaluru</Text>
        </Box>
      </Card>

      <Card style={styles.row}>
        <AvatarGroup max={4} style={styles.fill}>
          {TEAM.map((name, index) => (
            <Avatar key={name} name={name} backgroundColor={TINTS[index % 4]} />
          ))}
        </AvatarGroup>
        <Text color="onSurface">{TEAM.length} members</Text>
      </Card>

      <Box style={styles.row}>
        <Avatar source={icon} name="rn-neo" size="sm" />
        <Avatar source={icon} name="rn-neo" />
        <Avatar source={icon} name="rn-neo" size="lg" />
        <Avatar source={icon} name="rn-neo" size="lg" radius="full" />
      </Box>

      <Box style={styles.row}>
        <Avatar name="Prince" size="sm" backgroundColor="primary" />
        {/* This image can't be loaded, so the initials stay. */}
        <Avatar
          source={{ uri: 'data:image/png;base64,broken' }}
          name="Sam Ortiz"
          backgroundColor="error"
        />
        <Avatar name="Guest" size="lg" backgroundColor="surface" fallback="?" />
        <Avatar
          name="李小龙"
          size="lg"
          radius="full"
          backgroundColor="#c4b5fd"
        />
      </Box>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fill: {
    flex: 1,
  },
});
