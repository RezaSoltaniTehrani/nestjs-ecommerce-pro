import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
// const whitelistData = [
//   {
//     address: '0x99fF3414E2243233C5498A1bE8EFCCe6aDe90eDd',
//     email: 'ciannellanunes@gmail.com',
//     name: 'Frederico Nunes',
//     price: '2',
//     amount: '50000',
//   },
//   {
//     address: '0xe05E110015c4E5def67a4ed23f27b55481E0f9e8',
//     email: 'fbagrampos@hotmail.com',
//     name: 'Francisco das Chagas Botelho de Araujo',
//     price: '2',
//     amount: '50000',
//   },
//   {
//     address: '0xC52e156434240593845eF7EDcA0c2F86B1C1168c',
//     email: 'pjrmypatrimonial@gmail.com',
//     name: 'RMY Patrimonial Ltda',
//     price: '2.5',
//     amount: '50000',
//   },
//   {
//     address: '0xfD8C39B5C0CdfBfa01e21c6a1D68c558f9890113',
//     email: 'renato.smeneze@hotmail.com',
//     name: 'Renato Menezes de Araujo',
//     price: '2.5',
//     amount: '50000',
//   },
//   {
//     address: '0x5Bd7dF4ac47EEf978B2253c54Ca220878B0fCabF',
//     email: 'chavdavid@gmail.com',
//     name: 'David de Figueiredo Chaves',
//     price: '3',
//     amount: '2400',
//   },
//   {
//     address: '0xD294e9862d1226bb4Ff1faa460ab0dB2b508ffe5',
//     email: 'pereira.elayne@gmail.com',
//     name: 'Elayne Aparecida Pereira',
//     price: '3',
//     amount: '1000',
//   },
//   {
//     address: '0xa370Bf3427A05C763403101712F7Cbf5626584E7',
//     email: 'rubenscastelani@gmail.com',
//     name: 'Rubens Castelani Barbosa',
//     price: '3',
//     amount: '1000',
//   },
//   {
//     address: '0x33594BF4B68e7BC55DDbbA5794F1e423f93101E3',
//     email: 'anderson.cenipa@gmail.com',
//     name: 'Anderson de Souza',
//     price: '3',
//     amount: '1000',
//   },
//   {
//     address: '0x7Cb8A4DA853cA8648552Dc091dB309b31A4e9816',
//     email: 'mateuscarassa@gmail.com',
//     name: 'Igor Mateus Carassato',
//     price: '3',
//     amount: '1000',
//   },
//   {
//     address: '0xeFB2148bf30ed0b034E7AcCab57CcdfCBF1e09F5',
//     email: 'fabioconsortecnt@gmail.com',
//     name: 'Fabio Augusto Consorte',
//     price: '3',
//     amount: '1000',
//   },
// ];

export const createWhitelist = async () => {
  // await prisma.whitelisted.deleteMany();
  await prisma.whitelisted.createMany({
    data: [
      {
        address: '0x6B27744534b80F859621cccf25d1e67D12ef7804',
        email: 'guilhermegrassipinheiroj@gmail.com',
        name: 'Joao Guilherme Grassi Pinheiro',
        price: '1',
        amount: '200',
      },
    ],
  });
};
createWhitelist().then(() => {
  console.log('done');
});
