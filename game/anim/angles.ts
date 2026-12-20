// Every movement has these rotation channels. Other channels (e.g. sink)
// exist only on the clips that animate them.
const rest = {
  coat: 0, head: 0, pack: 0,
  nearThigh: 0, nearShin: 0, nearBoot: 0,
  farThigh: 0, farShin: 0, farBoot: 0,
  nearArm: 0, nearHand: 0, farArm: 0, farHand: 0,
  ribbon: 0, tail: 0, stream: 0,
};
export type Channel = keyof typeof rest;
export type Pose = typeof rest & Record<string, number>;
export const restPose = (): Pose => ({ ...rest });
