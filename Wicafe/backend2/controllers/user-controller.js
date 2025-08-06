const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Op } = require('sequelize');
const md5 = require('md5');
const joi = require('joi');
const userModel = require('../models/index').user;

const validateUser = (data) => {
    const requiredFields = ['username', 'password'];

    for (const field of requiredFields) {
        if (!data.hasOwnProperty(field) || data[field] === '') {
            return {
                status: false,
                message: `Field '${field}' is required`
            };
        }
    }

    // Additional validation logic, such as checking for valid email format, password strength, etc.

    return {
        status: true,
        message: "Validation successful"
    };
};

exports.getUser = async (request, response) => {
    try {
        let result = await userModel.findAll();
        return response.json({
            status: true,
            data: result
        });
    } catch (error) {
        return response.json({
            status: false,
            message: error.message
        });
    }
};

exports.findUser = async (request, response) => {
    try {
        let keyword = request.body.keyword;
        let result = await userModel.findAll({
            where: {
                [Op.or]: {
                    nama_user: { [Op.substring]: keyword },
                    role: { [Op.substring]: keyword },
                    username: { [Op.substring]: keyword }
                }
            }
        });

        return response.json({
            status: true,
            data: result
        });
    } catch (error) {
        return response.json({
            status: false,
            message: error.message
        });
    }
};

exports.addUser = async (request, response) => {
    try {
        let resultValidation = validateUser(request.body);
        if (resultValidation.status === false) {
            return response.json({
                status: false,
                message: resultValidation.message
            });
        }

        request.body.password = md5(request.body.password);
        await userModel.create(request.body);
        return response.json({
            status: true,
            message: 'Data user berhasil ditambahkan'
        });
    } catch (error) {
        return response.json({
            status: false,
            message: error.message
        });
    }
};

exports.updateUser = async (request, response) => {
    try {
        let id_user = request.params.id_user;

        // Log the incoming request body for debugging
        console.log("Incoming request body:", request.body);

        // If password is provided in the request, hash it with md5
        if (request.body.password) {
            request.body.password = md5(request.body.password);
        }

        // Perform the update in the database
        await userModel.update(request.body, { where: { id_user: id_user } });

        return response.json({
            status: true,
            message: 'Data user berhasil diubah'
        });
    } catch (error) {
        // Log the error for debugging
        console.error("Error in updateUser:", error);

        return response.json({
            status: false,
            message: error.message
        });
    }
};

exports.deleteUser = async (request, response) => {
    try {
        let id_user = request.params.id_user;
        await userModel.destroy({ where: { id_user: id_user } });
        return response.json({
            status: true,
            message: 'Data user berhasil dihapus'
        });
    } catch (error) {
        return response.json({
            status: false,
            message: error.message
        });
    }
};

exports.roleUser = async (request, response) => {
    try {
        const param = { role: request.params.role };
        const user = await userModel.findAll({ where: param });
        if (user.length > 0) {
            return response.json({
                status: "success",
                data: user
            });
        } else {
            return response.status(404).json({
                status: "error",
                message: "Data tidak ditemukan"
            });
        }
    } catch (error) {
        return response.status(400).json({
            status: "error",
            message: error.message
        });
    }
};