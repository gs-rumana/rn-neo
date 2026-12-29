import { useColorScheme, ScrollView, StyleSheet, View } from 'react-native';
import {
  NeoProvider,
  DefaultLightTheme,
  DefaultDarkTheme,
  Card,
  Avatar,
  Accordion,
  Button,
  Divider,
  Dialog,
  Text,
  Badge,
  Pressable,
  Input,
  Checkbox,
  Radio,
  Switch,
  Alert,
  Progress,
  Skeleton,
  Select,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Toaster,
  toast,
} from 'rn-neo';
import { useState } from 'react';
import { useFonts } from 'expo-font';

import { sections } from './sections';

export default function App() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? DefaultDarkTheme : DefaultLightTheme;

  const [fontsLoaded] = useFonts({
    'SpaceGrotesk-Bold': require('../assets/fonts/SpaceGrotesk-Bold.ttf'),
    'SpaceGrotesk-Medium': require('../assets/fonts/SpaceGrotesk-Medium.ttf'),
    'SpaceGrotesk-Regular': require('../assets/fonts/SpaceGrotesk-Regular.ttf'),
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <NeoProvider
      theme={theme}
      config={{
        fonts: {
          bold: 'SpaceGrotesk-Bold',
          medium: 'SpaceGrotesk-Medium',
          normal: 'SpaceGrotesk-Regular',
        },
      }}
    >
      <View
        style={[
          styles.appContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Showcase />
        <Toaster />
      </View>
    </NeoProvider>
  );
}

function Showcase() {
  const [checkboxValue, setCheckboxValue] = useState(false);
  const [radioValue, setRadioValue] = useState<'a' | 'b' | 'c'>('a');
  const [switchValue, setSwitchValue] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [plainDialogVisible, setPlainDialogVisible] = useState(false);
  const [progress, setProgress] = useState(0.4);
  const [selectValue, setSelectValue] = useState<string>();
  const [sheetValue, setSheetValue] = useState<number>();
  const [loading, setLoading] = useState(true);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <ProfileExample />
      {/* ── Card ── */}
      <Section title="Card">
        <Card>
          <Text fontWeight="bold" fontSize="lg">
            Default Card
          </Text>
          <Text color="muted" fontSize="sm">
            border, shadow and surface background out of the box
          </Text>
        </Card>

        <Card backgroundColor="primary" radius="md" shadowSize="lg">
          <Text color="onPrimary" fontWeight="bold">
            Custom Card
          </Text>
          <Text color="onPrimary" fontSize="sm">
            Primary background with large shadow
          </Text>
        </Card>
      </Section>

      {/* ── Dialog ── */}
      <Section title="Dialog">
        <Pressable border shadow onPress={() => setDialogVisible(true)}>
          <Text color="onPrimary" fontWeight="bold" align="center">
            Open Dialog
          </Text>
        </Pressable>

        <Pressable
          backgroundColor="secondary"
          border
          shadow
          onPress={() => setPlainDialogVisible(true)}
        >
          <Text color="onSecondary" fontWeight="bold" align="center">
            Non-dismissable Dialog
          </Text>
        </Pressable>

        <Dialog
          visible={dialogVisible}
          onClose={() => setDialogVisible(false)}
          title="Delete item?"
          footer={
            <>
              <Pressable
                backgroundColor="surface"
                border
                shadow
                onPress={() => setDialogVisible(false)}
              >
                <Text fontWeight="bold">Cancel</Text>
              </Pressable>
              <Pressable
                backgroundColor="error"
                border
                shadow
                onPress={() => setDialogVisible(false)}
              >
                <Text color="onError" fontWeight="bold">
                  Delete
                </Text>
              </Pressable>
            </>
          }
        >
          <Text color="muted">
            This action can't be undone. Tap the backdrop or Cancel to dismiss.
          </Text>
        </Dialog>

        <Dialog
          visible={plainDialogVisible}
          onClose={() => setPlainDialogVisible(false)}
          dismissable={false}
          title="Heads up"
          backgroundColor="primary"
          radius="md"
          shadowSize="lg"
          titleColor="onPrimary"
          footer={
            <Pressable
              backgroundColor="surface"
              border
              shadow
              onPress={() => setPlainDialogVisible(false)}
            >
              <Text fontWeight="bold">Got it</Text>
            </Pressable>
          }
        >
          <Text color="onPrimary">
            Backdrop press is disabled — use the button to close.
          </Text>
        </Dialog>
      </Section>

      {/* ── Text ── */}
      <Section title="Text">
        <Text fontSize="3xl" fontWeight="bold">
          3xl bold
        </Text>
        <Text fontSize="2xl" fontWeight="bold">
          2xl bold
        </Text>
        <Text fontSize="xl" fontWeight="medium">
          xl medium
        </Text>
        <Text fontSize="lg">lg normal</Text>
        <Text fontSize="md" color="muted">
          md muted
        </Text>
        <Text fontSize="sm" color="muted">
          sm muted
        </Text>
        <Text fontSize="md" color="primary" fontWeight="bold">
          primary color
        </Text>
        <Text fontSize="md" color="secondary" fontWeight="bold">
          secondary color
        </Text>
      </Section>

      {/* ── Badge ── */}
      <Section title="Badge">
        <View style={styles.row}>
          <Badge>Default</Badge>
          <Badge size="sm" backgroundColor="success">
            Success
          </Badge>
          <Badge size="sm" backgroundColor="error">
            Error
          </Badge>
          <Badge size="sm" backgroundColor="warning">
            Warning
          </Badge>
        </View>

        <View style={styles.row}>
          <Badge size="lg" backgroundColor="secondary">
            Large
          </Badge>
          <Badge size="md" backgroundColor="primary" radius="none">
            No Radius
          </Badge>
          <Badge size="md" backgroundColor="surface" border shadow>
            Outlined
          </Badge>
        </View>
      </Section>

      {/* ── Pressable ── */}
      <Section title="Pressable">
        <Pressable border shadow onPress={() => {}}>
          <Text color="onPrimary" fontWeight="bold" align="center">
            Primary Button
          </Text>
        </Pressable>

        <Pressable
          backgroundColor="secondary"
          border
          shadow
          radius="md"
          onPress={() => {}}
        >
          <Text color="onSecondary" fontWeight="bold" align="center">
            Secondary Button
          </Text>
        </Pressable>

        <Pressable
          backgroundColor="surface"
          border
          shadow
          onPress={() => {}}
          loading
        >
          <Text fontWeight="bold" align="center">
            Loading State
          </Text>
        </Pressable>

        <Pressable
          backgroundColor="surface"
          border
          shadow
          onPress={() => {}}
          disabled
        >
          <Text fontWeight="bold" align="center" color="muted">
            Disabled State
          </Text>
        </Pressable>
      </Section>

      {/* ── Input ── */}
      <Section title="Input">
        <Input
          placeholder="Default input"
          value={inputValue}
          onChangeText={setInputValue}
          border
          shadow
          backgroundColor="surface"
        />

        <Input
          placeholder="With radius"
          border
          shadow
          radius="md"
          backgroundColor="surface"
        />

        <Input
          placeholder="Large shadow on focus"
          border
          shadow
          shadowSize="lg"
          backgroundColor="surface"
        />
      </Section>

      {/* ── Checkbox ── */}
      <Section title="Checkbox">
        <View style={styles.row}>
          <Checkbox
            checked={checkboxValue}
            onChange={setCheckboxValue}
            border
            shadow
          />
          <Text>{checkboxValue ? 'Checked' : 'Unchecked'}</Text>
        </View>

        <View style={styles.row}>
          <Checkbox
            checked={true}
            onChange={() => {}}
            size="sm"
            border
            shadow
          />
          <Checkbox
            checked={true}
            onChange={() => {}}
            size="md"
            border
            shadow
          />
          <Checkbox
            checked={true}
            onChange={() => {}}
            size="lg"
            border
            shadow
          />
        </View>

        <View style={styles.row}>
          <Checkbox
            checked={false}
            onChange={() => {}}
            border
            shadow
            disabled
          />
          <Text color="muted">Disabled</Text>
        </View>

        <View style={styles.row}>
          <Checkbox
            checked={true}
            onChange={() => {}}
            border
            shadow
            backgroundColor={{ true: 'secondary', false: 'surface' }}
            checkColor={{ true: 'onSecondary', false: 'onSurface' }}
          />
          <Text>Custom colors</Text>
        </View>
      </Section>

      {/* ── Radio ── */}
      <Section title="Radio">
        <View style={styles.row}>
          {(['a', 'b', 'c'] as const).map((v) => (
            <View key={v} style={styles.radioItem}>
              <Radio
                selected={radioValue === v}
                onChange={() => setRadioValue(v)}
                border
                shadow
                radius="full"
              />
              <Text>{v.toUpperCase()}</Text>
            </View>
          ))}
        </View>

        <View style={styles.row}>
          <Radio
            selected={true}
            onChange={() => {}}
            size="sm"
            border
            shadow
            radius="full"
          />
          <Radio
            selected={true}
            onChange={() => {}}
            size="md"
            border
            shadow
            radius="full"
          />
          <Radio
            selected={true}
            onChange={() => {}}
            size="lg"
            border
            shadow
            radius="full"
          />
        </View>

        <View style={styles.row}>
          <Radio
            selected={true}
            onChange={() => {}}
            border
            shadow
            radius="full"
            backgroundColor={{ true: 'secondary', false: 'surface' }}
            innerColor={{ true: 'onSecondary', false: 'onSurface' }}
          />
          <Text>Custom colors</Text>
        </View>
      </Section>

      {/* ── Switch ── */}
      <Section title="Switch">
        <View style={styles.row}>
          <Switch
            value={switchValue}
            onChange={setSwitchValue}
            border
            shadow
            radius="full"
          />
          <Text>{switchValue ? 'On' : 'Off'}</Text>
        </View>

        <View style={styles.row}>
          <Switch
            value={true}
            onChange={() => {}}
            size="sm"
            border
            shadow
            radius="full"
          />
          <Switch
            value={true}
            onChange={() => {}}
            size="md"
            border
            shadow
            radius="full"
          />
          <Switch
            value={true}
            onChange={() => {}}
            size="lg"
            border
            shadow
            radius="full"
          />
        </View>

        <View style={styles.row}>
          <Switch
            value={true}
            onChange={() => {}}
            border
            shadow
            radius="full"
            backgroundColor={{ true: 'success', false: 'muted' }}
            thumbColor={{ true: 'onSuccess', false: 'onPrimary' }}
          />
          <Text>Custom colors</Text>
        </View>

        <View style={styles.row}>
          <Switch
            value={false}
            onChange={() => {}}
            border
            shadow
            radius="full"
            disabled
          />
          <Text color="muted">Disabled</Text>
        </View>
      </Section>

      {/* ── Alert ── */}
      <Section title="Alert">
        <Alert
          title="Heads up"
          description="Your trial ends in 3 days. Add a card to keep your projects."
        />
        <Alert
          backgroundColor="error"
          title="Payment failed"
          description="We couldn't charge the card ending in 4242."
        />
      </Section>

      {/* ── Progress ── */}
      <Section title="Progress">
        <Progress value={progress} />
        <Progress value={progress} size="sm" fillColor="secondary" />
        <Progress value={progress} size="lg" radius="full" shadow />
        <View style={styles.row}>
          <Pressable
            backgroundColor="surface"
            onPress={() => setProgress((p) => Math.max(0, p - 0.2))}
          >
            <Text fontWeight="bold">− 20%</Text>
          </Pressable>
          <Pressable onPress={() => setProgress((p) => Math.min(1, p + 0.2))}>
            <Text color="onPrimary" fontWeight="bold">
              + 20%
            </Text>
          </Pressable>
        </View>
      </Section>

      {/* ── Skeleton ── */}
      <Section title="Skeleton">
        <Card>
          {loading ? (
            <View style={styles.skeletonRow}>
              <Skeleton width={44} height={44} radius="full" />
              <View style={styles.skeletonLines}>
                <Skeleton width="60%" />
                <Skeleton height={12} />
              </View>
            </View>
          ) : (
            <View style={styles.skeletonRow}>
              <Badge radius="full">AL</Badge>
              <View style={styles.skeletonLines}>
                <Text fontWeight="bold">Ada Lovelace</Text>
                <Text color="muted" fontSize="sm">
                  Loaded content replaces the placeholders
                </Text>
              </View>
            </View>
          )}
        </Card>
        <Pressable
          backgroundColor="surface"
          onPress={() => setLoading((l) => !l)}
        >
          <Text fontWeight="bold" align="center">
            {loading ? 'Finish loading' : 'Load again'}
          </Text>
        </Pressable>
      </Section>

      {/* ── Tabs ── */}
      <Section title="Tabs">
        <Tabs defaultValue="account">
          <TabsList>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
            <TabsTrigger value="team" disabled>
              Team
            </TabsTrigger>
          </TabsList>
          <TabsContent value="account">
            <Card>
              <Text fontWeight="bold">Account</Text>
              <Text color="muted" fontSize="sm">
                Update your name and email address.
              </Text>
            </Card>
          </TabsContent>
          <TabsContent value="billing">
            <Card>
              <Text fontWeight="bold">Billing</Text>
              <Text color="muted" fontSize="sm">
                Manage your plan and payment method.
              </Text>
            </Card>
          </TabsContent>
        </Tabs>
      </Section>

      {/* ── Select ── */}
      <Section title="Select">
        <Select
          title="Choose a fruit"
          placeholder="Pick a fruit"
          value={selectValue}
          onChange={setSelectValue}
          options={[
            { label: 'Apple', value: 'apple' },
            { label: 'Banana', value: 'banana' },
            { label: 'Cherry', value: 'cherry' },
            { label: 'Durian (sold out)', value: 'durian', disabled: true },
          ]}
        />

        <Select
          presentation="sheet"
          title="Choose a size"
          placeholder="Pick a size (bottom sheet)"
          value={sheetValue}
          onChange={setSheetValue}
          options={[
            { label: 'Small', value: 1 },
            { label: 'Medium', value: 2 },
            { label: 'Large', value: 3 },
            { label: 'Extra large', value: 4 },
          ]}
        />
      </Section>

      {/* ── Toast ── */}
      <Section title="Toast">
        <View style={styles.row}>
          <Pressable
            backgroundColor="surface"
            onPress={() =>
              toast('Draft saved', { description: 'Tap to dismiss.' })
            }
          >
            <Text fontWeight="bold">Default</Text>
          </Pressable>
          <Pressable
            backgroundColor="success"
            onPress={() => toast.success('Profile updated')}
          >
            <Text color="onSuccess" fontWeight="bold">
              Success
            </Text>
          </Pressable>
          <Pressable
            backgroundColor="error"
            onPress={() =>
              toast.error('Upload failed', {
                description: 'Check your connection and try again.',
              })
            }
          >
            <Text color="onError" fontWeight="bold">
              Error
            </Text>
          </Pressable>
        </View>
      </Section>

      {sections.map(({ title, Content }) => (
        <Section key={title} title={title}>
          <Content />
        </Section>
      ))}
    </ScrollView>
  );
}

function ProfileExample() {
  const [following, setFollowing] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <Section title="Avatar, Divider & Button">
        <Card padding="lg" backgroundColor="background">
          <View style={styles.row}>
            <Avatar
              radius="full"
              name="Maya Chen"
              size="lg"
              backgroundColor="secondary"
            />
            <View style={styles.profile}>
              <Text fontSize="xl" fontWeight="bold">
                Maya Chen
              </Text>
              <Text>Product designer</Text>
            </View>
            <Button
              size="sm"
              backgroundColor={following ? 'surface' : 'primary'}
              onPress={() => setFollowing(!following)}
              aria-selected={following}
            >
              {following ? 'Following' : 'Follow'}
            </Button>
          </View>
          <Divider marginVertical="lg" />
          <View style={styles.row}>
            <Avatar
              radius="full"
              backgroundColor="primary"
              name="Sam Rivera"
              size="sm"
            />
            <Avatar
              name="Noor Ali"
              size="sm"
              radius="md"
              backgroundColor="surface"
            />
            <Divider orientation="vertical" />
            <Text fontWeight="medium">2 collaborators</Text>
          </View>
        </Card>
      </Section>

      <Section title="Accordion">
        <Accordion
          title="About Maya"
          expanded={expanded}
          onExpandedChange={setExpanded}
        >
          Maya designs mobile tools for illustrators and printmakers.
        </Accordion>
        <Accordion
          title="Current project"
          backgroundColor="secondary"
          defaultExpanded
        >
          A pocket guide to screen printing, from mixing inks to pulling the
          first print.
        </Accordion>
      </Section>
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text fontSize="xl" fontWeight="bold" style={styles.sectionTitle}>
        {title}
      </Text>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  container: {
    padding: 16,
    gap: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    marginBottom: 4,
  },
  sectionContent: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  profile: { flex: 1, minWidth: 115 },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  skeletonLines: {
    flex: 1,
    gap: 8,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
