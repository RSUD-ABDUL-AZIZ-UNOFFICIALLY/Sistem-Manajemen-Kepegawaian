const {
    sequelize,
    User,
    Instalasi,
    Departemen,
    Absen,
    Admin_Absen,
    Jnsdns,
    Jdldns,
    Cuti,
    Jns_cuti,
    Ledger_cuti,
    Maps_Absen,
} = require("../models");
const { Op, literal } = require("sequelize");
async function cekCutiAcc(periode, year) {
    let findCuti = await Ledger_cuti.findAll({
        where: {
            // nik_user: account.nik,
            periode: year
        },
        attributes: ['nik_user','periode', 'sisa_cuti'],
        include: [
            {
                model: Cuti,
                as: 'data_cuti',
                attributes: ['id', 'type_cuti', 'mulai', 'samapi'],
                where: { mulai: { [Op.startsWith]: periode }, },
                include: [
                    {
                        model: Jns_cuti,
                        as: 'jenis_cuti',
                        attributes: ['type_cuti']
                    },
                ]
            },
            {
                model: User,
                as:'User_cuti',
                attributes: ['nama', 'nik', 'dep', 'status'],
            }
        ],
        order: [
            ["createdAt", "ASC"]
        ]
    })
    console.log(findCuti)
    for (let i of findCuti) {
        
        console.log(JSON.stringify(i,null,2))
        let cuti = i.data_cuti.dataValues;
        let account = i.User_cuti.dataValues
        const typeMap = {
            "Cuti Tahunan": "CT",
            "Cuti Bersama": "CB",
            "Cuti Besar": "CB",
            "Cuti Sakit": "CS",
            "Cuti Melahirkan": "CM",
            "Cuti Alasan Penting": "CAP"
        };

        const typeCT = typeMap[cuti.jenis_cuti.type_cuti];
        const mulai = new Date(cuti.mulai);
        const sampai = new Date(cuti.samapi);

        for (let d = new Date(mulai); d <= sampai; d.setDate(d.getDate() + 1)) {
            const tanggal = d.toISOString().split('T')[0];
            console.log(tanggal);
            let isExsis = await Jdldns.findOne({
                where: {
                    nik: account.nik,
                    date: tanggal
                }
            })
            if (isExsis) {
                let update = await Jdldns.update({
                    typeDns: typeCT + "-" + account.dep,
                }, {
                    where: {
                        nik: account.nik,
                        date: tanggal
                    }
                })
                console.log(update)
            }

        }
    }

}

cekCutiAcc('2026-12', '2026')