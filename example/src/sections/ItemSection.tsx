import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Badge, Box, Item, ItemGroup, Pressable, Text, toast } from 'rn-neo';

export default function ItemSection() {
  const [push, setPush] = useState(true);
  const [digest, setDigest] = useState(false);

  return (
    <View style={styles.section}>
      <Item
        backgroundColor="secondary"
        border
        shadow
        start={<Initial letter="M" />}
        title="Maya Torres"
        description="maya@example.com"
        onPress={() => toast('Profile')}
      />

      <ItemGroup>
        <Item
          title="Push notifications"
          description="Replies and mentions"
          switchValue={push}
          onSwitchChange={setPush}
        />
        <Item
          title="Weekly email"
          switchValue={digest}
          onSwitchChange={setDigest}
        />
        <Item
          title="Text messages"
          description="Add a phone number first"
          switchValue={false}
          onSwitchChange={() => {}}
          disabled
        />
        <Item
          title="Language"
          end="English"
          onPress={() => toast('Language')}
        />
        <Item title="Help center" onPress={() => toast('Help center')} />
      </ItemGroup>

      <View>
        <Item
          start={<Initial letter="J" />}
          title="Jonas Weber"
          description="Wants to join your team"
          end={
            <Pressable
              paddingVertical="sm"
              paddingHorizontal="lg"
              hitSlop={8}
              accessibilityLabel="Accept Jonas Weber"
              onPress={() => toast.success('Accepted')}
            >
              <Text color="onPrimary" fontWeight="bold">
                Accept
              </Text>
            </Pressable>
          }
        />
        <Item
          start={<Initial letter="A" />}
          title="Ada Lin"
          description="Joined yesterday"
          end={
            <Badge backgroundColor="secondary" size="sm">
              Admin
            </Badge>
          }
        />
      </View>
    </View>
  );
}

function Initial({ letter }: { letter: string }) {
  return (
    <Box aria-hidden backgroundColor="background" border style={styles.initial}>
      <Text fontWeight="bold">{letter}</Text>
    </Box>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 16,
  },
  initial: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
