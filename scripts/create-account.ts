import { PrivyClient } from '@privy-io/server-auth';
import { config } from 'dotenv';

config();

async function createAccount() {
  const privy = new PrivyClient(
    process.env.PRIVY_APP_ID,
    process.env.PRIVY_APP_SECRET,
  );
  const user = await privy.importUser({
    createEthereumSmartWallet: true,
    createEthereumWallet: true,
    linkedAccounts: [
      {
        type: 'email',
        address: 'renato_sezenem@hotmail.com',
      },
    ],
  });
  console.log(user);
}
createAccount().then(() => {
  console.log('done');
});
