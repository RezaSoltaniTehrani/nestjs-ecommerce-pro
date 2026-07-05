import { PrivyClient } from '@privy-io/server-auth';
import { config } from 'dotenv';

config();

const appId = process.env.PRIVY_APP_ID;
const appSecret = process.env.PRIVY_APP_SECRET;

if (!appId || !appSecret) {
  throw new Error('PRIVY_APP_ID and PRIVY_APP_SECRET must be set');
}
// const whitelistList = [
//   'ciannellanunes@gmail.com',
//   'fbagrampos@hotmail.com',
//   'pjrmypatrimonial@gmail.com',
//   'renato_smezenem@hotmail.com',
//   'chavdavid@gmail.com',
//   'pereira.elayne@gmail.com',
//   'rubenscastelani@gmail.com',
//   'anderson.cenipa@gmail.com',
//   'mateuscarassa@gmail.com',
//   'fabioconsortecnt@gmail.com',
// ];
async function preGenerateAccountsForWhitelist() {
  const privy = new PrivyClient(appId, appSecret);
  const users = await privy.getUsers();
  for (const user of users) {
    await privy.createWallets({
      userId: user.id,
      createEthereumWallet: true,
      createEthereumSmartWallet: true,
    });
  }
}

preGenerateAccountsForWhitelist().then(() => {
  console.log('done');
});
