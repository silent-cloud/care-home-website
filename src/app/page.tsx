"use client";
import React from "react";
import Link from "next/link";
import { Card, Carousel, Image, Typography, Row, Col, Space } from "antd";

const { Title, Text } = Typography;

const Home: React.FC = () => {
	const onChange = (currentSlide: number) => {
		console.log(currentSlide);
	};
    //const currentDate = Date.now();

	return (
        <div className="home-page">
            <Carousel className="home-carousel" autoplay afterChange={onChange} effect="fade" autoplaySpeed={5000}>
                <div>
                    <Image
                        src="/assets/care_home_front_10x4.png"
                        alt="Front view of the care home"
                        width="100%"
                        preview={false}
                    />
                </div>
                <div>
                    <Image
                        src="/assets/dining_area2_10x4.png"
                        alt="Dining area of the care home"
                        width="100%"
                        preview={false}
                    />
                </div>
                <div>
                    <Image
                        src="/assets/living_room_10x4.png"
                        alt="The living room of the care home"
                        width="100%"
                        preview={false}
                    />
                </div>
                <div>
                    <Image
                        src="/assets/bedroom2_1_10x4.png"
                        alt="Bedroom #2 of the care home"
                        width="100%"
                        preview={false}
                    />
                </div>
            </Carousel>
            <Row className="home-content" gutter={[16, 16]} style={{ marginTop: "24px" }}>
                <Col xl={24}>
                    <Card>
                        <Space orientation="vertical" size='large' style={{ width: '100%' }}>
                            <Title level={1} style={{ textAlign: 'center' }}>Our Mission</Title>
                            <Text className="home-copy">
                                At <b>Long Creek Haven Care Home</b>, our goal is to be one of the unique outstanding facilities of its kind in Northern California. 
                                Our primary purpose of our program is to provide the utmost level of individual care, safety, and comfort for our residents. We 
                                are driven to make our residents feel at home and protected in a safe environment, where their needs are met or exceeded. We promote 
                                an encourage home like spirit atmosphere where they can feel free to mingle and develop lasting friendships. We are committed in 
                                preserving the dignity of each individual with respect in meeting their physical, emotional, and social needs.
                            </Text>
                        </Space>
                    </Card>
                </Col>
            </Row>
            <Row className="home-content" gutter={[16, 16]} style={{ marginTop: "20px" }}>
                <Col xl={24}>
                    <Card>
                        <Space orientation="vertical" size='large' style={{ width: '100%' }}>
                            <Text className="home-copy">
                                We provide a warm and welcoming environment for our residents. 
                                Our dedicated staff is committed to ensuring the comfort and well-being of each individual. 
                                We offer personalized care plans tailored to meet the unique needs of our residents, 
                                ensuring they receive the highest quality of care. Our home is designed to be a safe and comfortable space,
                                with spacious living areas, and cozy bedrooms for relaxation. We encourage social interaction and 
                                provide various activities to keep our residents engaged and active. We invite you to explore our 
                                services and learn more about how we can support you or your loved ones. For more information, 
                                please visit our <Link href="/services">Services</Link> page.
                            </Text>
                            <p className="home-copy" style={{ textAlign: "center" }}>
                                If you have any questions or would like to schedule a visit, please feel free to reach out to us. You can contact us via email at <a href="mailto:longcreekhavencarehome@gmail.com">longcreekhavencarehome@gmail.com</a>. 
                                We look forward to hearing from you and assisting you in any way we can.
                            </p>
                        </Space>
                    </Card>
                </Col>
            </Row>
            <Row className="home-content" gutter={[32, 16]} style={{ marginTop: "20px", marginBottom: "20px" }}>
                <Col xs={24} lg={12}>
                    <Card style={{ height: '100%' }}>
                        <Space orientation="vertical" size='large' style={{ width: '100%' }}>
                            <Title level={1} style={{ textAlign: 'center'}}>Services</Title>
                            <Row gutter={[16, 8]}>
                                <Col xs={12}>
                                    <Image
                                        src="/assets/bedroom2_2.png"
                                        alt="Bedroom in the care home"
                                        width="100%"
                                        preview={false}
                                        className="site-image"
                                    />
                                </Col>
                                <Col xs={12}>
                                    <Image
                                        src="/assets/bathroom2_2.png"
                                        alt="Bathroom in the care home"
                                        width="100%"
                                        preview={false}
                                        className="site-image"
                                    />
                                </Col>
                                <Col xs={12}>
                                    <Image
                                        src="/assets/dining_area2.png"
                                        alt="Dining area in the care home"
                                        width="100%"
                                        preview={false}
                                        className="site-image"
                                    />
                                </Col>
                                <Col xs={12}>
                                    <Image
                                        src="/assets/living_room4x3.png"
                                        alt="Living room in the care home"
                                        width="100%"
                                        preview={false}
                                        className="site-image"
                                    />
                                </Col>
                            </Row>
                            <div style={{  padding: '2%', width: '100%' }}>
                                <Title level={1} style={{ textAlign: 'center' }}>Assist with Daily Living</Title>
                                <ul className={"list-disc list-inside site-list"}>
                                    <li>Assistance with bathing, dressing, grooming, and personal hygiene</li>
                                    <li>Medication management and reminders</li>
                                    <li>Meal preparation and dietary assistance</li>
                                    <li>Mobility assistance and fall prevention</li>
                                    <li>Housekeeping and laundry services</li>
                                </ul>
                            </div>
                        </Space>
                    </Card>
                </Col>
                <Col xs={24} lg={12}>
                    <Card style={{ height: '100%' }}>
                        <Space orientation="vertical" size='large' style={{ alignItems: 'center', width: '100%' }}>
                            <Title level={1} style={{ textAlign: 'center'}}>License</Title>
                            <Image
                                src="/assets/business_license_scaled.png"
                                alt="License of Long Creek Haven Care Home"
                            />
                        </Space>
                    </Card>
                </Col>
            </Row>
        </div>
	);
};

export default Home;
